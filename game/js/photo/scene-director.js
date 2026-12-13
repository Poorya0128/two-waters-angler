// Photo scene director (§8.1): applies a PhotoState, stages ambient motion, freezes & renders cleanly.
import {
  buildCoverScene, buildLedgerScene, buildShopScene, buildFrostlightScene,
} from './photo-states.js';

export function stagePhotoScene(photo, ctx) {
  const {
    game, session, reader, hooks,
  } = ctx;
  const {
    setScreen, showHeadline, hideHeadline, showCatchCard,
    setShopTab, updateFishingUi, stepAmbient, renderScene,
  } = hooks;

  if (photo === 'cover') {
    const info = buildCoverScene(game);
    setScreen('fishing');
    session.setAim(info.aimDist);
    session.setDepth(info.depthM);
    session.stageFight(info.fight.species, info.fight.weightLb, info.castDist);
    session.fight = info.fight;
    session.cleanHook = true;
    session.lastStrike = info.lastStrike;
    reader.reset();
    for (let i = 0; i < 90; i++) {
      reader.sample({
        x: session.castX,
        tapPhase: i > 58 && i <= 72 ? (i - 58) / 14 : null,
        takePhase: i > 74 ? (i - 74) / 16 : null,
        handId: 'lift',
        phase: 'take',
      }, 6 + i / 15, 'breezy', 'feather', game.water);
    }
    showHeadline('THE CARP BOLTS FOR THE HOLLOW', 'lean back against the run · ease off on the shakes · reel when it rolls');
    updateFishingUi();
  } else if (photo === 'ledger') {
    buildLedgerScene(game);
    setScreen('ledger');
  } else if (photo === 'shop') {
    const info = buildShopScene(game);
    setScreen('shop');
    setShopTab(info.tab || 'rod', info.selectedId);
  } else if (photo === 'frostlight') {
    const info = buildFrostlightScene(game);
    setScreen('fishing');
    session.setAim(info.aimDist);
    session.depthM = info.depthM;
    session.castDist = info.castDist;
    session.castX = hooks.distToX(info.castDist);
    session.phase = 'card';
    session.fish = info.species;
    session.weightLb = info.weightLb;
    session.cleanHook = true;
    session.lastStrike = { result: 'clean', frac: 0.31, reaction: 0.31 };
    session.refreshOdds();
    reader.reset();
    for (let i = 0; i < 90; i++) {
      reader.sample({
        x: session.castX,
        tapPhase: null,
        takePhase: i > 70 ? (i - 70) / 20 : null,
        handId: 'sink',
        phase: 'take',
      }, 6 + i / 15, 'snow', 'lantern', game.water);
    }
    showCatchCard(info.lastCatch);
    hideHeadline();
    updateFishingUi();
  } else if (photo === 'look') {
    setScreen('fishing');
    hooks.hideFishingFrame();
  } else if (photo === 'map') {
    game.state.unlockedWaters = ['willow', 'frostlight'];
    setScreen('map');
  } else if (photo === 'components') {
    setScreen('fishing');
  }

  if (typeof stepAmbient === 'function') {
    for (let step = 0; step < 180; step++) {
      stepAmbient(1 / 60);
    }
  }
  renderScene(12);
  document.documentElement.dataset.photoReady = 'yes';
  document.body.dataset.photoReady = 'yes';
}
