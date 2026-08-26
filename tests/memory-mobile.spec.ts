import { test, expect, type Page, type Locator } from '@playwright/test';

/**
 * Simule 500 parties du mini-jeu Memory jouées par un vrai doigt sur mobile
 * (viewport + touch events OnePlus 8T), pour vérifier qu'aucune carte ne
 * reste "flipped" (retournée) sans être ni matched ni sélectionnable après
 * le délai de résolution d'un mismatch — le bug historique. Le test exige
 * 100% de réussite : la moindre carte figée ou partie bloquée fait échouer
 * immédiatement le test entier (aucune tolérance).
 */

// OnePlus 8T : écran 2400×1080 @ 3x DPR, Android/Chrome, tactile.
// Pas de profil `devices[...]` officiel pour ce modèle → défini manuellement.
const ONEPLUS_8T = {
  viewport: { width: 412, height: 915 },
  deviceScaleFactor: 3,
  isMobile: true,
  hasTouch: true,
  userAgent:
    'Mozilla/5.0 (Linux; Android 13; KB2001) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Mobile Safari/537.36',
};

test.use({ ...ONEPLUS_8T });

const RUNS = 500;
const MISMATCH_RESOLVE_MS = 900; // délai du setTimeout côté jeu
const SETTLE_MARGIN_MS = 500; // marge avant de considérer une carte "figée"

async function skipEggStage(page: Page) {
  await page.goto('/debug');
  await page.getByRole('button', { name: '🛠️' }).tap();
  const nextStage = page.getByRole('button', { name: 'Stade suivant' });
  for (let i = 0; i < 3; i++) {
    if (await page.getByTitle('Mini-jeux').isVisible().catch(() => false)) break;
    await nextStage.tap();
  }
  await page.getByRole('button', { name: '🛠️' }).tap();
}

async function openMemoryGame(page: Page) {
  await page.getByTitle('Mini-jeux').tap();
  await page.getByRole('button', { name: /Memory/ }).tap();
}

async function playableIndexes(cards: Locator): Promise<number[]> {
  const states = await cards.evaluateAll((els) =>
    els.map((el) => ({
      state: el.getAttribute('data-state'),
      disabled: (el as HTMLButtonElement).disabled,
    })),
  );
  return states
    .map((s, i) => ({ ...s, i }))
    .filter((s) => s.state === 'hidden' && !s.disabled)
    .map((s) => s.i);
}

async function assertNoStuckCard(cards: Locator, runIndex: number, attempt: number) {
  const states = await cards.evaluateAll((els) =>
    els.map((el) => ({
      state: el.getAttribute('data-state'),
      disabled: (el as HTMLButtonElement).disabled,
    })),
  );
  // Une carte "flipped" (donc face visible) qui n'est ni matched ni disabled
  // après le délai de résolution du mismatch est une carte figée : le clic
  // ne fait plus rien car flip() ignore les cartes déjà flipped.
  const stuckCount = states.filter((s) => s.state === 'flipped' && !s.disabled).length;
  expect(
    stuckCount,
    `run ${runIndex}, tentative ${attempt}: ${stuckCount} carte(s) restée(s) figée(s) en "flipped" sans match`,
  ).toBe(0);
}

async function playOneGame(page: Page, runIndex: number) {
  const cards = page.getByTestId('memory-card');
  const total = await cards.count();
  expect(total, `run ${runIndex}: le plateau doit avoir des cartes`).toBeGreaterThan(0);

  // Un tirage aléatoire sans mémorisation peut demander bien plus que total/2 coups
  // dans le pire cas (aucune stratégie, cartes rechoisies au hasard à chaque fois) ;
  // grande marge pour ne pas faire échouer une partie juste "malchanceuse".
  const maxAttempts = total * total;

  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    const matchedCount = (
      await cards.evaluateAll((els) => els.filter((el) => el.getAttribute('data-state') === 'matched').length)
    );
    if (matchedCount === total) {
      // Victoire : le jeu déclenche automatiquement onComplete (+600ms) puis onDone
      // (+1200ms) qui ramène sur l'écran principal — on laisse ce flux se dérouler.
      await page.waitForTimeout(2200);
      return;
    }

    const candidates = await playableIndexes(cards);
    if (candidates.length < 2) {
      // Plus assez de cartes jouables mais la partie n'est pas terminée → blocage.
      await assertNoStuckCard(cards, runIndex, attempt);
      throw new Error(`run ${runIndex}: plus de paire jouable alors que ${total - matchedCount} carte(s) restent non matched`);
    }

    const i1 = candidates[Math.floor(Math.random() * candidates.length)]!;
    await cards.nth(i1).tap();
    await page.waitForTimeout(150 + Math.random() * 200); // délai humain entre 2 taps

    const remaining = (await playableIndexes(cards)).filter((i) => i !== i1);
    if (remaining.length === 0) {
      await page.waitForTimeout(MISMATCH_RESOLVE_MS + SETTLE_MARGIN_MS);
      await assertNoStuckCard(cards, runIndex, attempt);
      throw new Error(`run ${runIndex}: aucune 2e carte jouable après avoir retourné la carte ${i1}`);
    }
    const i2 = remaining[Math.floor(Math.random() * remaining.length)]!;
    await cards.nth(i2).tap();

    // Laisse le temps au jeu de résoudre le match ou de retourner les cartes après mismatch.
    await page.waitForTimeout(MISMATCH_RESOLVE_MS + SETTLE_MARGIN_MS);
    await assertNoStuckCard(cards, runIndex, attempt);

    // Revérifie immédiatement après ce coup pour ne pas perdre une itération
    // avant de constater la victoire (évite un faux "blocage" sur la dernière paire).
    const matchedAfter = await cards.evaluateAll(
      (els) => els.filter((el) => el.getAttribute('data-state') === 'matched').length,
    );
    if (matchedAfter === total) {
      await page.waitForTimeout(2200);
      return;
    }
  }

  throw new Error(`run ${runIndex}: partie non terminée après ${maxAttempts} tentatives, suspicion de blocage`);
}

test('Memory: 500 parties mobiles sans carte figée', async ({ page }) => {
  test.setTimeout(90 * 60 * 1000); // 500 parties à ~1s/coup, marge large

  await skipEggStage(page);

  for (let run = 1; run <= RUNS; run++) {
    await openMemoryGame(page);
    await playOneGame(page, run);

    // Sécurité : si on n'est pas revenus automatiquement (partie interrompue avant
    // la victoire, cas qui ne devrait pas arriver ici), on force le retour.
    const backBtn = page.getByRole('button', { name: 'Retour' }).first();
    if (await backBtn.isVisible().catch(() => false)) await backBtn.tap();
  }
});
