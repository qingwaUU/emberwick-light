// Emberwick Light — game state machine and puzzle logic.
// Owns everything about the current play session: what Mara has read and
// opened, what she carries, what Pip thinks of her, the dialogue on screen,
// and whether the lamp is lit before dawn. Rendering only reads this state;
// input only calls the methods here.

import {
  CANVAS_W,
  DIALOGUE,
  DIALOGUE_H,
  DIALOGUE_W,
  DIALOGUE_X,
  DIALOGUE_Y,
  DAWN_SECONDS,
  HOTSPOTS,
  INVENTORY_H,
  INVENTORY_Y,
  ITEMS,
  START_INVENTORY,
} from './config.js';

export function createWorld(seed, onSound) {
  const state = {
    seed,
    // Puzzle progress flags, in the order the player is meant to find them.
    readLogbook: false,
    fuseOpen: false,
    lampOiled: false,
    hasMatches: false,
    lampLit: false,
    // Pip remembers how he has been treated.
    pipFed: false,
    pipFriendly: false,
    pipHasKey: false,
    // The fish starts on the table; the matches start on the high shelf.
    fishTaken: false,
    matchesOnShelf: true,
    // Inventory and selection.
    inventory: START_INVENTORY.slice(),
    selected: null,
    // Dialogue: the line on screen, plus a queue of lines to show next.
    dialogue: null,
    dialogueQueue: [],
    // Hover state for the tooltip and pointer cursor.
    hover: null,
    hoverX: 0,
    hoverY: 0,
    // End states and the dawn countdown.
    won: false,
    lost: false,
    dawnElapsed: 0,
    dawnTotal: DAWN_SECONDS,
    muted: false,
    // True once the player has clicked anything; the title overlay waits.
    started: false,
    // Staged screenshot mode; set by shots.js.
    shot: null,
    // Animation clock, in seconds since the scene started.
    time: 0,
  };

  function say(text, speaker) {
    state.dialogue = { text, speaker: speaker || 'Mara' };
  }

  function queueSay(text, speaker) {
    state.dialogueQueue.push({ text, speaker: speaker || 'Mara' });
  }

  function sound(name) {
    if (state.muted) return;
    if (typeof onSound === 'function') onSound(name);
  }

  function hasItem(id) {
    return state.inventory.indexOf(id) !== -1;
  }

  function giveItem(id) {
    if (!hasItem(id)) state.inventory.push(id);
  }

  function takeItem(id) {
    const at = state.inventory.indexOf(id);
    if (at !== -1) state.inventory.splice(at, 1);
    if (state.selected === id) state.selected = null;
  }

  // Which hotspots are actually clickable right now. The fish disappears
  // once taken; the shelf stops being a hotspot once the matches are gone.
  function visibleHotspots() {
    const list = ['lamp', 'logbook', 'fusebox', 'pip'];
    if (state.matchesOnShelf) list.push('shelf');
    if (!state.fishTaken) list.push('fish');
    return list;
  }

  function hotspotAt(x, y) {
    const names = visibleHotspots();
    for (let i = names.length - 1; i >= 0; i -= 1) {
      const rect = HOTSPOTS[names[i]];
      if (x >= rect.x && x <= rect.x + rect.w && y >= rect.y && y <= rect.y + rect.h) {
        return names[i];
      }
    }
    return null;
  }

  function itemAt(x, y) {
    if (y < INVENTORY_Y || y > INVENTORY_Y + INVENTORY_H) return null;
    const slotW = 110;
    const startX = (CANVAS_W - state.inventory.length * slotW) / 2;
    for (let i = 0; i < state.inventory.length; i += 1) {
      const sx = startX + i * slotW;
      if (x >= sx && x <= sx + slotW - 10 && y >= INVENTORY_Y + 8 && y <= INVENTORY_Y + INVENTORY_H - 8) {
        return state.inventory[i];
      }
    }
    return null;
  }

  // ---- Interactions -------------------------------------------------------

  function examineLamp() {
    if (state.lampLit) { say(DIALOGUE.lampLit); return; }
    if (state.lampOiled) { say(DIALOGUE.lampOiled); return; }
    say(DIALOGUE.lampExamine);
  }

  function examineLogbook() {
    sound('page');
    if (state.readLogbook) { say(DIALOGUE.logbookAgain); return; }
    state.readLogbook = true;
    say(DIALOGUE.logbook);
  }

  function examineFusebox() {
    if (state.fuseOpen) { say(DIALOGUE.fuseOpen); return; }
    say(DIALOGUE.fuseLocked);
  }

  function examineShelf() {
    if (!state.lampOiled) { say(DIALOGUE.shelfHigh); return; }
    if (state.pipFriendly) {
      state.matchesOnShelf = false;
      state.hasMatches = true;
      giveItem('matches');
      sound('clunk');
      say(DIALOGUE.pipFetch);
      queueSay(DIALOGUE.matchesGot);
      return;
    }
    say(DIALOGUE.shelfPip);
  }

  function examineFish() {
    state.fishTaken = true;
    giveItem('fish');
    sound('click');
    say(DIALOGUE.fishTake);
  }

  function examinePip() {
    if (state.pipFriendly) {
      say('Pip winds around your ankles, purring. A good crewmate, in the end.');
      return;
    }
    sound('click');
    say(DIALOGUE.pipMeow);
  }

  // Using an inventory item on a hotspot. Returns true when the item was
  // consumed by a real puzzle step.
  function useItemOn(itemId, hotName) {
    if (hotName === 'fusebox' && itemId === 'key') {
      if (state.fuseOpen) { say(DIALOGUE.fuseOpen); return true; }
      state.fuseOpen = true;
      sound('clunk');
      say(DIALOGUE.keyUse);
      queueSay(DIALOGUE.fuseOpen);
      return true;
    }
    if (hotName === 'lamp' && itemId === 'oil') {
      if (!state.fuseOpen) { say(DIALOGUE.needFuse); return true; }
      if (state.lampOiled) { say(DIALOGUE.lampOiled); return true; }
      state.lampOiled = true;
      takeItem('oil');
      sound('pour');
      say(DIALOGUE.oilUse);
      queueSay(DIALOGUE.lampOiled);
      return true;
    }
    if (hotName === 'lamp' && itemId === 'matches') {
      if (!state.lampOiled) { say(DIALOGUE.needOil); return true; }
      if (!state.fuseOpen) { say(DIALOGUE.needFuse); return true; }
      state.lampLit = true;
      state.won = true;
      takeItem('matches');
      sound('match');
      sound('hum');
      say(DIALOGUE.lampLit);
      queueSay(DIALOGUE.win);
      return true;
    }
    if (hotName === 'pip' && itemId === 'fish') {
      takeItem('fish');
      state.pipFed = true;
      state.pipFriendly = true;
      sound('click');
      say(DIALOGUE.fishGive);
      queueSay(DIALOGUE.pipFed);
      return true;
    }
    if (hotName === 'fusebox') { say(DIALOGUE.fuseWrongItem); return true; }
    if (hotName === 'lamp') { say(DIALOGUE.lampNoOil); return true; }
    return false;
  }

  function clickHotspot(name) {
    sound('click');
    if (state.selected) {
      const used = useItemOn(state.selected, name);
      state.selected = null;
      if (used) return;
    }
    if (name === 'lamp') examineLamp();
    else if (name === 'logbook') examineLogbook();
    else if (name === 'fusebox') examineFusebox();
    else if (name === 'shelf') examineShelf();
    else if (name === 'fish') examineFish();
    else if (name === 'pip') examinePip();
  }

  // ---- Public API ---------------------------------------------------------

  const world = {
    state,

    setHover(x, y) {
      state.hoverX = x;
      state.hoverY = y;
      state.hover = hotspotAt(x, y);
    },
    clearHover() {
      state.hover = null;
    },
    hoveredHotspot() {
      return state.hover;
    },
    hoverName() {
      return state.hover ? HOTSPOTS[state.hover].name : null;
    },

    clearSelection() {
      state.selected = null;
    },
    toggleMute() {
      state.muted = !state.muted;
    },

    advanceDialogue() {
      if (state.dialogueQueue.length > 0) {
        state.dialogue = state.dialogueQueue.shift();
      } else {
        state.dialogue = null;
      }
    },

    clickAt(x, y) {
      state.started = true;
      if (state.won || state.lost) {
        // Clicking the end screen starts a fresh night.
        world.reset();
        return;
      }
      const item = itemAt(x, y);
      if (item) {
        state.selected = state.selected === item ? null : item;
        sound('click');
        return;
      }
      // Clicking the dialogue box itself advances it instead of acting on
      // the scene; clicks beside the box still reach the hotspots.
      if (state.dialogue && x >= DIALOGUE_X && x <= DIALOGUE_X + DIALOGUE_W
        && y >= DIALOGUE_Y && y <= DIALOGUE_Y + DIALOGUE_H) {
        world.advanceDialogue();
        return;
      }
      const hot = hotspotAt(x, y);
      if (hot) clickHotspot(hot);
    },

    reset() {
      const fresh = createWorld(state.seed, onSound);
      Object.keys(state).forEach((key) => { delete state[key]; });
      Object.assign(state, fresh.state);
    },

    update(dt) {
      state.time += dt;
      if (!state.won && !state.lost && !state.shot) {
        state.dawnElapsed += dt;
        if (state.dawnElapsed >= state.dawnTotal) {
          state.lost = true;
          say(DIALOGUE.lose);
        }
      }
    },

    // Staged states for the four screenshots. Each one sets the exact
    // puzzle progress, dialogue and inventory the shot needs.
    applyShot(name) {
      state.shot = name;
      if (name === 'start') {
        say(DIALOGUE.lampExamine);
      } else if (name === 'play') {
        state.readLogbook = true;
        state.fuseOpen = true;
        state.lampOiled = true;
        // The oil can stays in hand, selected, as if mid-pour.
        state.selected = 'oil';
        say('The fuse box is open and the lamp is oiled. Now — a light.');
      } else if (name === 'end') {
        state.readLogbook = true;
        state.fuseOpen = true;
        state.lampOiled = true;
        state.lampLit = true;
        state.won = true;
        takeItem('oil');
        say(DIALOGUE.win);
      } else if (name === 'cat') {
        state.pipFed = true;
        state.pipFriendly = true;
        state.pipHasKey = true;
        say('Pip trots in, very proud, with the brass key in his mouth.');
      }
    },
  };

  return world;
}
