const STORAGE_KEY = "loags.raidGroup.v1";
const API_KEY_STORAGE_KEY = "loags.lostarkApiKey.v1";
const LOSTARK_API_BASE = "https://developer-lostark.game.onstove.com";
const REFRESH_COOLDOWN_SECONDS = 60;
const APP_VERSION = "v0.1";

const fallbackRaids = [
  {
    id: "act4_normal",
    displayName: "4막 : 아르모체(노말)",
    category: "카제로스 레이드",
    minItemLevel: 1700,
    memberCount: 8,
    partyCount: 2,
    membersPerParty: 4,
  },
  {
    id: "act4_hard",
    displayName: "4막 : 아르모체(하드)",
    category: "카제로스 레이드",
    minItemLevel: 1720,
    memberCount: 8,
    partyCount: 2,
    membersPerParty: 4,
  },
  {
    id: "actend_normal",
    displayName: "종막 : 카제로스(노말)",
    category: "카제로스 레이드",
    minItemLevel: 1710,
    memberCount: 8,
    partyCount: 2,
    membersPerParty: 4,
  },
  {
    id: "actend_hart",
    displayName: "종막 : 카제로스(하드)",
    category: "카제로스 레이드",
    minItemLevel: 1730,
    memberCount: 8,
    partyCount: 2,
    membersPerParty: 4,
  },
  {
    id: "serca_normal",
    displayName: "세르카 노말",
    category: "그림자 레이드",
    minItemLevel: 1700,
    memberCount: 4,
    partyCount: 1,
    membersPerParty: 4,
  },
  {
    id: "serca_hard",
    displayName: "세르카 하드",
    category: "그림자 레이드",
    minItemLevel: 1730,
    memberCount: 4,
    partyCount: 1,
    membersPerParty: 4,
  },
  {
    id: "serca_nightmare",
    displayName: "세르카 나메",
    category: "그림자 레이드",
    minItemLevel: 1740,
    memberCount: 4,
    partyCount: 1,
    membersPerParty: 4,
  },
  {
    id: "horizon_cathedral_1",
    displayName: "지평의 성당 - 1단계",
    category: "어비스 던전",
    minItemLevel: 1700,
    memberCount: 4,
    partyCount: 1,
    membersPerParty: 4,
  },
  {
    id: "horizon_cathedral_2",
    displayName: "지평의 성당 - 2단계",
    category: "어비스 던전",
    minItemLevel: 1720,
    memberCount: 4,
    partyCount: 1,
    membersPerParty: 4,
  },
  {
    id: "horizon_cathedral_3",
    displayName: "지평의 성당 - 3단계",
    category: "어비스 던전",
    minItemLevel: 1750,
    memberCount: 4,
    partyCount: 1,
    membersPerParty: 4,
  },
  {
    id: "act1_exhard",
    displayName: "(EX)에기르 (하드)",
    category: "카제로스 레이드",
    minItemLevel: 1750,
    memberCount: 8,
    partyCount: 2,
    membersPerParty: 4,
  },
  {
    id: "act1_exnightmare",
    displayName: "(EX)에기르 (나메)",
    category: "카제로스 레이드",
    minItemLevel: 1770,
    memberCount: 8,
    partyCount: 2,
    membersPerParty: 4,
  },
  {
    id: "act2_exhard",
    displayName: "(EX)아브렐슈드 (하드)",
    category: "카제로스 레이드",
    minItemLevel: 1750,
    memberCount: 8,
    partyCount: 2,
    membersPerParty: 4,
  },
  {
    id: "act2_exnightmare",
    displayName: "(EX)아브렐슈드 (나메)",
    category: "카제로스 레이드",
    minItemLevel: 1770,
    memberCount: 8,
    partyCount: 2,
    membersPerParty: 4,
  },
];

const demoCharacters = {
};

const state = {
  raids: [],
  characters: [],
  activeRaidId: "",
  groupName: "",
  groupView: "list",
  editingGroupId: null,
  draftGroupColor: "#20252e",
  groups: [],
  parties: [],
  refreshCooldownTimer: null,
};

const elements = {
  characterSearchForm: document.querySelector("#characterSearchForm"),
  characterNameInput: document.querySelector("#characterNameInput"),
  refreshCharactersButton: document.querySelector("#refreshCharactersButton"),
  characterList: document.querySelector("#characterList"),
  characterCount: document.querySelector("#characterCount"),
  statusText: document.querySelector("#statusText"),
  raidSelect: document.querySelector("#raidSelect"),
  groupList: document.querySelector("#groupList"),
  groupListView: document.querySelector("#groupListView"),
  groupViewButtons: document.querySelectorAll("[data-group-view]"),
  groupNameInput: document.querySelector("#groupNameInput"),
  groupModal: document.querySelector("#groupModal"),
  groupModalTitle: document.querySelector("#groupModalTitle"),
  closeGroupModalButton: document.querySelector("#closeGroupModalButton"),
  cancelGroupModalButton: document.querySelector("#cancelGroupModalButton"),
  saveGroupButton: document.querySelector("#saveGroupButton"),
  apiKeyInput: document.querySelector("#apiKeyInput"),
  saveApiKeyButton: document.querySelector("#saveApiKeyButton"),
  saveButton: document.querySelector("#saveButton"),
  restoreButton: document.querySelector("#restoreButton"),
  resetButton: document.querySelector("#resetButton"),
  toast: document.querySelector("#toast"),
  canvas: document.querySelector("#sceneCanvas"),
};

function formatNumber(value) {
  return Number(value).toLocaleString("ko-KR", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

function formatCompactNumber(value) {
  return String(Math.trunc(Number(value)));
}

function normalizeItemLevel(value) {
  if (typeof value === "number") {
    return value;
  }
  return Number(String(value).replaceAll(",", ""));
}

function getTextColorForBackground(hexColor) {
  const fallbackColor = "#f5f7fb";
  const normalized = String(hexColor || "").replace("#", "");
  if (!/^[0-9a-fA-F]{6}$/.test(normalized)) {
    return fallbackColor;
  }

  const red = parseInt(normalized.slice(0, 2), 16);
  const green = parseInt(normalized.slice(2, 4), 16);
  const blue = parseInt(normalized.slice(4, 6), 16);
  const luminance = (red * 299 + green * 587 + blue * 114) / 1000;
  return luminance > 150 ? "#101318" : "#f8fafc";
}

function getActiveRaid() {
  return state.raids.find((raid) => raid.id === state.activeRaidId) || state.raids[0];
}

function createId(prefix) {
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
}

async function loadRaidPresets() {
  state.raids = fallbackRaids.filter((raid) => Number(raid.minItemLevel) >= 1640);
  state.activeRaidId = state.raids[0]?.id || "";
}

async function searchCharacter(name) {
  const trimmedName = name.trim();
  if (!trimmedName) {
    return null;
  }

  try {
    elements.statusText.textContent = `${trimmedName} 캐릭터 정보를 조회하고 있습니다.`;
    const profile = await lostarkFetch(`/armories/characters/${encodeURIComponent(trimmedName)}/profiles`);
    const siblings = await lostarkFetch(`/characters/${encodeURIComponent(trimmedName)}/siblings`).catch(() => []);
    return normalizeCharacter(profile, trimmedName, siblings);
  } catch (error) {
    if (demoCharacters[trimmedName]) {
      elements.statusText.textContent = `${error.message} 예시 데이터로 표시했습니다.`;
      return demoCharacters[trimmedName];
    }
    elements.statusText.textContent = error.message;
    return null;
  }
}

async function refreshCharacters() {
  if (state.characters.length === 0) {
    elements.statusText.textContent = "갱신할 캐릭터가 없습니다.";
    return;
  }

  startRefreshCooldown();
  elements.statusText.textContent = `${state.characters.length}명의 캐릭터 정보를 갱신하고 있습니다.`;

  const refreshedCharacters = [];
  for (const character of state.characters) {
    const refreshed = await searchCharacter(character.originalName);
    if (!refreshed) {
      refreshedCharacters.push(character);
      continue;
    }

    refreshedCharacters.push({
      ...character,
      ...refreshed,
      displayName: character.displayName,
      color: character.color,
    });
  }

  state.characters = refreshedCharacters;
  saveState(false);
  renderCharacters();
  renderParties();
  renderGroupList();
  elements.statusText.textContent = "캐릭터 정보를 갱신했습니다.";
}

function startRefreshCooldown() {
  let remainingSeconds = REFRESH_COOLDOWN_SECONDS;
  elements.refreshCharactersButton.disabled = true;
  elements.refreshCharactersButton.textContent = `갱신 ${remainingSeconds}s`;

  window.clearInterval(state.refreshCooldownTimer);
  state.refreshCooldownTimer = window.setInterval(() => {
    remainingSeconds -= 1;
    elements.refreshCharactersButton.textContent = `갱신 ${remainingSeconds}s`;

    if (remainingSeconds <= 0) {
      window.clearInterval(state.refreshCooldownTimer);
      state.refreshCooldownTimer = null;
      elements.refreshCharactersButton.disabled = false;
      elements.refreshCharactersButton.textContent = "갱신";
    }
  }, 1000);
}

async function lostarkFetch(endpoint) {
  const apiKey = getApiKey();
  if (!apiKey) {
    throw new Error("API 키를 입력하고 키 저장을 눌러주세요.");
  }

  const response = await fetch(`${LOSTARK_API_BASE}${endpoint}`, {
    headers: {
      accept: "application/json",
      authorization: `bearer ${apiKey}`,
    },
  });

  if (!response.ok) {
    if (response.status === 401) {
      throw new Error("API 키 인증에 실패했습니다. 키 값을 확인해주세요.");
    }
    if (response.status === 404) {
      throw new Error("캐릭터 정보를 찾을 수 없습니다.");
    }
    throw new Error(`로스트아크 API 응답 오류: ${response.status}`);
  }

  return response.json();
}

function getApiKey() {
  return (localStorage.getItem(API_KEY_STORAGE_KEY) || elements.apiKeyInput.value || "").replace(/^bearer\s+/i, "").trim();
}

function saveApiKey() {
  const apiKey = elements.apiKeyInput.value.replace(/^bearer\s+/i, "").trim();
  if (!apiKey) {
    elements.statusText.textContent = "저장할 API 키를 입력해주세요.";
    return;
  }

  localStorage.setItem(API_KEY_STORAGE_KEY, apiKey);
  elements.apiKeyInput.value = apiKey;
  elements.statusText.textContent = "API 키를 브라우저 로컬 저장소에 저장했습니다.";
}

function createAccountKey(character, siblings) {
  if (!Array.isArray(siblings) || siblings.length === 0) {
    return `${character.ServerName || character.server || "unknown"}:${character.CharacterName || character.name}`;
  }

  const names = siblings
    .map((sibling) => sibling.CharacterName)
    .filter(Boolean)
    .sort((a, b) => a.localeCompare(b, "ko"));

  return `${character.ServerName || character.server || "unknown"}:${names.join("|")}`;
}

function normalizeCharacter(character, fallbackName, siblings = []) {
  return {
    originalName: character.originalName || character.name || character.CharacterName || fallbackName,
    displayName: character.displayName || character.name || character.CharacterName || fallbackName,
    accountKey: character.accountKey || createAccountKey(character, siblings),
    server: character.server || character.ServerName || "",
    className: character.className || character.CharacterClassName || "",
    itemLevel: normalizeItemLevel(character.itemLevel || character.ItemAvgLevel || 0),
    combatPower: normalizeItemLevel(character.combatPower || character.CombatPower || 0),
    color: character.color || "#20252e",
  };
}

function isSameCharacterInfo(source, target) {
  if (!source || !target) {
    return false;
  }

  if (source.originalName && target.originalName && source.originalName === target.originalName) {
    return true;
  }

  if (source.accountKey && target.accountKey && source.accountKey === target.accountKey) {
    return true;
  }

  return (
    source.server === target.server &&
    source.className === target.className &&
    Number(source.itemLevel) === Number(target.itemLevel) &&
    Number(source.combatPower) === Number(target.combatPower)
  );
}

function syncCharacterFields(sourceCharacter, updates) {
  state.characters = state.characters.map((character) => {
    if (!isSameCharacterInfo(sourceCharacter, character)) {
      return character;
    }

    return {
      ...character,
      ...updates,
    };
  });
}

function createEmptyParties(raid) {
  return Array.from({ length: raid.partyCount }, (_, partyIndex) => ({
    partyNumber: partyIndex + 1,
    members: Array.from({ length: raid.membersPerParty }, () => null),
  }));
}

function createGroupPartiesFromExisting(raid, existingGroup) {
  const nextParties = createEmptyParties(raid);
  if (!existingGroup) {
    return nextParties;
  }

  const existingMembers = existingGroup.parties.flatMap((party) => party.members).filter(Boolean);
  const maxSlots = raid.partyCount * raid.membersPerParty;
  existingMembers.slice(0, maxSlots).forEach((memberName, index) => {
    const partyIndex = Math.floor(index / raid.membersPerParty);
    const slotIndex = index % raid.membersPerParty;
    nextParties[partyIndex].members[slotIndex] = memberName;
  });

  return nextParties;
}

function renderRaidSelect() {
  elements.raidSelect.innerHTML = state.raids
    .map((raid) => `<option value="${raid.id}">${raid.displayName}</option>`)
    .join("");
  elements.raidSelect.value = state.activeRaidId;
}

function renderRaidSummary() {
  return;
}

function renderCharacters() {
  elements.characterCount.textContent = `${state.characters.length}명`;
  elements.characterList.innerHTML = state.characters.map((character) => renderCharacterCard(character)).join("");
  elements.statusText.textContent = state.characters.length
    ? "블럭을 드래그해서 아래 파티 슬롯에 배치할 수 있습니다."
    : "검색한 캐릭터가 이곳에 블럭으로 배치됩니다.";

  elements.characterList.querySelectorAll(".character-card").forEach(bindCardEvents);
  elements.characterList.querySelectorAll(".character-card").forEach((card) => {
    card.addEventListener("dragover", (event) => {
      event.preventDefault();
    });

    card.addEventListener("drop", (event) => {
      event.preventDefault();
      if (event.dataTransfer.getData("application/x-loags-source") !== "character-list") {
        return;
      }
      reorderCharacterList(card.dataset.name, event.dataTransfer.getData("text/plain"));
    });
  });
}

function renderCharacterCard(character, options = {}) {
  const controls = options.controls !== false;
  const draggable = options.draggable !== false;
  const backgroundColor = character.color || "#20252e";
  const textColor = getTextColorForBackground(backgroundColor);
  const mutedColor = textColor === "#101318" ? "rgba(16, 19, 24, 0.68)" : "rgba(248, 250, 252, 0.72)";

  return `
    <article class="character-card" draggable="${draggable}" data-name="${character.originalName}" style="--card-bg: ${backgroundColor}; --card-text: ${textColor}; --card-muted: ${mutedColor};">
      ${
        controls
          ? `<button class="remove-character" type="button" data-remove-name="${character.originalName}" aria-label="${character.originalName} 제거">
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M6 6l12 12M18 6 6 18" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" />
        </svg>
      </button>`
          : ""
      }
      <div class="character-title-row">
        <div class="editable-name" contenteditable="${controls ? "true" : "false"}" spellcheck="false" data-edit-name="${character.originalName}">${character.displayName}</div>
        <div class="original-name">(${character.originalName})</div>
      </div>
      <div class="card-class">${character.server} · ${character.className}</div>
      <div class="compact-stats">
        <div>Lv. ${formatCompactNumber(character.itemLevel)}&nbsp;&nbsp;cp. ${formatCompactNumber(character.combatPower)}</div>
      </div>
      ${
        controls
          ? `<button class="color-button" type="button" data-color-button="${character.originalName}" aria-label="${character.originalName} 블럭 색상 변경">
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M12 3a9 9 0 0 0 0 18h1.6c1.2 0 2.1-.9 2.1-2.1 0-.5-.2-1-.5-1.4-.4-.5-.5-1.2-.2-1.8.3-.6.9-1 1.6-1h1.1A3.3 3.3 0 0 0 21 11.4C21 6.8 17 3 12 3Z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" />
          <circle cx="8.2" cy="10" r="1.1" fill="currentColor" />
          <circle cx="11.2" cy="7.5" r="1.1" fill="currentColor" />
          <circle cx="14.9" cy="8.5" r="1.1" fill="currentColor" />
          <circle cx="9.8" cy="13.5" r="1.1" fill="currentColor" />
        </svg>
        <span class="color-dot" aria-hidden="true"></span>
      </button>
      <input class="character-color" type="color" value="${backgroundColor}" data-color-name="${character.originalName}" aria-hidden="true" tabindex="-1" />`
          : ""
      }
    </article>
  `;
}

function bindCardEvents(card) {
  card.addEventListener("dragstart", (event) => {
    card.classList.add("dragging");
    event.dataTransfer.setData("text/plain", card.dataset.name);
    event.dataTransfer.setData("application/x-loags-source", card.closest(".saved-member-slot") ? "group" : "character-list");
    const slot = card.closest(".saved-member-slot");
    if (slot) {
      event.dataTransfer.setData("application/x-loags-group", slot.dataset.group);
      event.dataTransfer.setData("application/x-loags-party", slot.dataset.party);
      event.dataTransfer.setData("application/x-loags-slot", slot.dataset.slot);
    }
  });

  card.addEventListener("dragend", () => {
    card.classList.remove("dragging");
  });

  const editableName = card.querySelector("[data-edit-name]");
  if (!editableName || editableName.contentEditable !== "true") {
    return;
  }

  editableName.addEventListener("blur", () => {
    const originalName = editableName.dataset.editName;
    const character = state.characters.find((item) => item.originalName === originalName);
    if (!character) {
      return;
    }
    syncCharacterFields(character, {
      displayName: editableName.textContent.trim() || character.originalName,
    });
    renderCharacters();
    renderParties();
    renderGroupList();
  });

  const colorPicker = card.querySelector("[data-color-name]");
  if (!colorPicker) {
    return;
  }

  colorPicker.addEventListener("dragstart", (event) => {
    event.stopPropagation();
  });

  colorPicker.addEventListener("click", (event) => {
    event.stopPropagation();
  });

  colorPicker.addEventListener("change", () => {
    const character = state.characters.find((item) => item.originalName === colorPicker.dataset.colorName);
    if (!character) {
      return;
    }

    syncCharacterFields(character, {
      color: colorPicker.value,
    });
    renderCharacters();
    renderParties();
    renderGroupList();
  });

  const colorButton = card.querySelector("[data-color-button]");
  colorButton.addEventListener("dragstart", (event) => {
    event.stopPropagation();
  });

  colorButton.addEventListener("click", (event) => {
    event.stopPropagation();
    colorPicker.click();
  });

  const removeButton = card.querySelector("[data-remove-name]");
  if (!removeButton) {
    return;
  }
  removeButton.addEventListener("dragstart", (event) => {
    event.stopPropagation();
  });

  removeButton.addEventListener("click", (event) => {
    event.stopPropagation();
    removeCharacter(removeButton.dataset.removeName);
  });
}

function reorderCharacterList(targetName, draggedName) {
  if (!targetName || !draggedName || targetName === draggedName) {
    return;
  }

  const draggedIndex = state.characters.findIndex((character) => character.originalName === draggedName);
  const targetIndex = state.characters.findIndex((character) => character.originalName === targetName);
  if (draggedIndex < 0 || targetIndex < 0) {
    return;
  }

  const [draggedCharacter] = state.characters.splice(draggedIndex, 1);
  state.characters.splice(targetIndex, 0, draggedCharacter);
  saveState(false);
  renderCharacters();
}

function removeCharacter(originalName) {
  state.characters = state.characters.filter((character) => character.originalName !== originalName);
  state.parties.forEach((party) => {
    party.members = party.members.map((memberName) => (memberName === originalName ? null : memberName));
  });
  state.groups = state.groups.map((group) => ({
    ...group,
    parties: group.parties.map((party) => ({
      ...party,
      members: party.members.map((memberName) => (memberName === originalName ? null : memberName)),
    })),
  }));
  elements.statusText.textContent = `${originalName} 캐릭터를 제거했습니다.`;
  saveState(false);
  renderCharacters();
  renderParties();
  renderGroupList();
}

function renderParties() {
  return;
}

function renderGroupList() {
  if (!elements.groupList) {
    return;
  }

  if (state.groups.length === 0) {
    elements.groupList.innerHTML = `
      <div class="empty-groups">
        <strong>생성한 그룹이 없습니다.</strong>
        <span>그룹생성에서 레이드와 파티 구성을 저장하면 이곳에 목록으로 표시됩니다.</span>
      </div>
    `;
    return;
  }

  elements.groupList.innerHTML = state.groups.map(renderSavedGroup).join("");

  elements.groupList.querySelectorAll(".character-card").forEach(bindCardEvents);

  elements.groupList.querySelectorAll("[data-edit-group]").forEach((button) => {
    button.addEventListener("click", () => editGroup(button.dataset.editGroup));
  });

  elements.groupList.querySelectorAll("[data-delete-group]").forEach((button) => {
    button.addEventListener("click", () => deleteGroup(button.dataset.deleteGroup));
  });

  elements.groupList.querySelectorAll("[data-group-color-button]").forEach((button) => {
    const colorInput = elements.groupList.querySelector(`[data-group-color-input="${button.dataset.groupColorButton}"]`);
    button.addEventListener("click", () => colorInput.click());
  });

  elements.groupList.querySelectorAll("[data-group-color-input]").forEach((input) => {
    input.addEventListener("change", () => {
      const group = state.groups.find((item) => item.id === input.dataset.groupColorInput);
      if (!group) {
        return;
      }
      group.color = input.value;
      saveState(false);
      renderGroupList();
    });
  });

  elements.groupList.querySelectorAll(".saved-member-slot").forEach((slot) => {
    slot.addEventListener("dragover", (event) => {
      event.preventDefault();
      slot.classList.add("over");
    });

    slot.addEventListener("dragleave", () => {
      slot.classList.remove("over");
    });

    slot.addEventListener("drop", (event) => {
      event.preventDefault();
      slot.classList.remove("over");
      placeCharacterInGroup(slot, event.dataTransfer.getData("text/plain"), {
        source: event.dataTransfer.getData("application/x-loags-source"),
        sourceGroupId: event.dataTransfer.getData("application/x-loags-group"),
        sourcePartyNumber: Number(event.dataTransfer.getData("application/x-loags-party")),
        sourceSlotIndex: Number(event.dataTransfer.getData("application/x-loags-slot")),
      });
    });
  });

  elements.groupList.querySelectorAll("[data-remove-member]").forEach((button) => {
    button.addEventListener("click", (event) => {
      event.stopPropagation();
      removeCharacterFromGroup(button.dataset.removeMember, Number(button.dataset.party), Number(button.dataset.slot));
    });
  });
}

function renderSavedGroup(group) {
  const raid = state.raids.find((item) => item.id === group.raidId);
  const backgroundColor = group.color || "#20252e";
  const textColor = getTextColorForBackground(backgroundColor);
  const mutedColor = textColor === "#101318" ? "rgba(16, 19, 24, 0.68)" : "rgba(248, 250, 252, 0.72)";
  const groupSizeClass = raid?.memberCount === 4 ? "four-member" : "eight-member";
  const info = raid
    ? [`${raid.category}`, `아이템 레벨 ${raid.minItemLevel}+`, `${raid.memberCount}인`, `${raid.partyCount}파티`]
    : ["저장된 레이드 정보 없음"];

  return `
    <article class="saved-group-card ${groupSizeClass}" style="--group-bg: ${backgroundColor}; --group-text: ${textColor}; --group-muted: ${mutedColor};">
      <header class="saved-group-header">
        <div class="saved-group-title-row">
          <h3>${group.name || "이름 없는 그룹"}</h3>
          <p>${raid?.displayName || "알 수 없는 레이드"}</p>
          <div class="saved-group-info">
            ${info.map((label) => `<span>${label}</span>`).join("")}
          </div>
        </div>
        <div class="saved-group-actions">
          <button class="icon-text-button" type="button" data-edit-group="${group.id}">수정</button>
          <button class="icon-text-button danger" type="button" data-delete-group="${group.id}">삭제</button>
          <button class="saved-group-color-button" type="button" data-group-color-button="${group.id}" aria-label="${group.name} 그룹박스 색상 변경">
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M12 3a9 9 0 0 0 0 18h1.6c1.2 0 2.1-.9 2.1-2.1 0-.5-.2-1-.5-1.4-.4-.5-.5-1.2-.2-1.8.3-.6.9-1 1.6-1h1.1A3.3 3.3 0 0 0 21 11.4C21 6.8 17 3 12 3Z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" />
              <circle cx="8.2" cy="10" r="1.1" fill="currentColor" />
              <circle cx="11.2" cy="7.5" r="1.1" fill="currentColor" />
              <circle cx="14.9" cy="8.5" r="1.1" fill="currentColor" />
              <circle cx="9.8" cy="13.5" r="1.1" fill="currentColor" />
            </svg>
            <span class="group-color-dot" style="background: ${backgroundColor};" aria-hidden="true"></span>
          </button>
          <input class="group-color-input" type="color" value="${backgroundColor}" data-group-color-input="${group.id}" aria-hidden="true" tabindex="-1" />
        </div>
      </header>
      <div class="saved-party-layout ${group.parties.length === 1 ? "single-party" : "double-party"}">
        ${group.parties.map((party) => renderSavedParty(group.id, party)).join("")}
      </div>
    </article>
  `;
}

function renderSavedParty(groupId, party) {
  const slots = party.members
    .map((memberName, index) => {
      const character = state.characters.find((item) => item.originalName === memberName);
      return `
        <div class="saved-member-slot" data-group="${groupId}" data-party="${party.partyNumber}" data-slot="${index}">
          ${
            character
              ? `
                <button class="remove-member" type="button" data-remove-member="${groupId}" data-party="${party.partyNumber}" data-slot="${index}" aria-label="${character.displayName} 슬롯에서 제거">
                  <svg viewBox="0 0 24 24" aria-hidden="true">
                    <path d="M6 6l12 12M18 6 6 18" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" />
                  </svg>
                </button>
                ${renderCharacterCard(character, { controls: false, draggable: true })}
              `
              : `<span>${index + 1}</span>`
          }
        </div>
      `;
    })
    .join("");

  return `
    <section class="saved-party">
      <header>${party.partyNumber}파티</header>
      <div class="saved-member-grid">${slots}</div>
    </section>
  `;
}

function renderParty(party) {
  const filledCount = party.members.filter(Boolean).length;
  const slots = party.members
    .map((memberName, slotIndex) => renderSlot(party.partyNumber, slotIndex, memberName))
    .join("");

  return `
    <section class="party-panel">
      <header class="party-header">
        <h3>${party.partyNumber}파티</h3>
        <span class="slot-count">${filledCount}/${party.members.length}</span>
      </header>
      <div class="slot-list">${slots}</div>
    </section>
  `;
}

function renderSlot(partyNumber, slotIndex, memberName) {
  const character = state.characters.find((item) => item.originalName === memberName);
  const content = character ? renderCharacterCard(character, { controls: false }) : `<div class="slot-placeholder">${slotIndex + 1}번 슬롯</div>`;

  return `
    <div class="party-slot" data-party="${partyNumber}" data-slot="${slotIndex}">
      ${content}
    </div>
  `;
}

function placeCharacter(slot, originalName) {
  placeCharacterInGroup(slot, originalName, {});
}

function placeCharacterInGroup(slot, originalName, dragMeta = {}) {
  const group = state.groups.find((item) => item.id === slot.dataset.group);
  const raid = state.raids.find((item) => item.id === group?.raidId);
  const character = state.characters.find((item) => item.originalName === originalName);
  if (!group || !raid || !character) {
    return;
  }

  const targetPartyNumber = Number(slot.dataset.party);
  const targetSlotIndex = Number(slot.dataset.slot);
  const isMovingInsideSameGroup = dragMeta.source === "group" && dragMeta.sourceGroupId === group.id;
  const isSameAccountAlreadyPlaced = group.parties.some((party) =>
    party.members.some((memberName, memberIndex) => {
      const isSourceSlot = isMovingInsideSameGroup && party.partyNumber === dragMeta.sourcePartyNumber && memberIndex === dragMeta.sourceSlotIndex;
      const member = state.characters.find((item) => item.originalName === memberName);
      return !isSourceSlot && member && member.accountKey && character.accountKey && member.accountKey === character.accountKey && member.originalName !== originalName;
    }),
  );
  const isSameCharacterAlreadyPlaced = group.parties.some((party) =>
    party.members.some((memberName, memberIndex) => {
      const isSourceSlot = isMovingInsideSameGroup && party.partyNumber === dragMeta.sourcePartyNumber && memberIndex === dragMeta.sourceSlotIndex;
      return !isSourceSlot && memberName === originalName;
    }),
  );

  if (character.itemLevel < raid.minItemLevel || isSameAccountAlreadyPlaced || isSameCharacterAlreadyPlaced) {
    const message = character.itemLevel < raid.minItemLevel
      ? "아이템 레벨 조건을 확인해주세요."
      : isSameAccountAlreadyPlaced
        ? "같은 계정 캐릭터는 중복 배치할 수 없습니다."
        : "같은 캐릭터는 중복 배치할 수 없습니다.";
    showInvalidDrop(slot, message);
    return;
  }

  const targetParty = group.parties.find((item) => item.partyNumber === targetPartyNumber);
  if (!targetParty) {
    return;
  }

  if (isMovingInsideSameGroup) {
    const sourceParty = group.parties.find((item) => item.partyNumber === dragMeta.sourcePartyNumber);
    if (sourceParty) {
      sourceParty.members[dragMeta.sourceSlotIndex] = targetParty.members[targetSlotIndex] || null;
    }
  } else {
    group.parties.forEach((party) => {
      party.members = party.members.map((memberName) => (memberName === originalName ? null : memberName));
    });
  }

  targetParty.members[targetSlotIndex] = originalName;
  group.updatedAt = new Date().toISOString();
  saveState(false);
  renderGroupList();
}

function removeCharacterFromGroup(groupId, partyNumber, slotIndex) {
  const group = state.groups.find((item) => item.id === groupId);
  const party = group?.parties.find((item) => item.partyNumber === partyNumber);
  if (!party) {
    return;
  }

  party.members[slotIndex] = null;
  group.updatedAt = new Date().toISOString();
  saveState(false);
  renderGroupList();
}

function showInvalidDrop(slot, message) {
  showToast(message);
  slot.classList.add("invalid-drop");
  window.setTimeout(() => slot.classList.remove("invalid-drop"), 500);
}

function showToast(message) {
  elements.toast.textContent = message;
  elements.toast.classList.add("show");
  window.clearTimeout(showToast.timer);
  showToast.timer = window.setTimeout(() => {
    elements.toast.classList.remove("show");
  }, 3000);
}

function renderAll() {
  renderRaidSelect();
  renderRaidSummary();
  renderCharacters();
  renderParties();
  renderGroupViews();
  renderGroupList();
}

function renderGroupViews() {
  elements.groupListView.classList.toggle("active", state.groupView === "list");
  elements.groupViewButtons.forEach((button) => {
    button.classList.toggle("active", button.dataset.groupView === "list" && state.groupView === "list");
  });
}

function switchGroupView(view) {
  if (view === "create") {
    openGroupModal();
    return;
  }
  state.groupView = "list";
  renderGroupViews();
}

function openGroupModal(groupId = null) {
  const group = groupId ? state.groups.find((item) => item.id === groupId) : null;
  state.editingGroupId = group?.id || null;
  state.activeRaidId = group?.raidId || state.raids[0]?.id || "";
  state.groupName = group?.name || "";
  elements.groupNameInput.value = state.groupName;
  elements.groupModalTitle.textContent = group ? "그룹 수정" : "그룹 생성";
  renderRaidSelect();
  elements.groupModal.classList.add("active");
  elements.groupModal.setAttribute("aria-hidden", "false");
  window.setTimeout(() => elements.groupNameInput.focus(), 0);
}

function closeGroupModal() {
  state.editingGroupId = null;
  elements.groupModal.classList.remove("active");
  elements.groupModal.setAttribute("aria-hidden", "true");
}

function saveState(showMessage = true) {
  state.groupName = elements.groupNameInput.value.trim();
  localStorage.setItem(
    STORAGE_KEY,
    JSON.stringify({
      characters: state.characters,
      groups: state.groups,
      activeRaidId: state.activeRaidId,
      groupName: state.groupName,
      groupView: state.groupView,
      draftGroupColor: state.draftGroupColor,
      parties: state.parties,
      savedAt: new Date().toISOString(),
    }),
  );
  if (showMessage) {
    elements.statusText.textContent = "현재 데이터를 저장했습니다.";
  }
}

function saveGroup() {
  const raid = getActiveRaid();
  const groupName = elements.groupNameInput.value.trim();
  if (!raid) {
    elements.statusText.textContent = "레이드를 먼저 선택해주세요.";
    return;
  }
  if (!groupName) {
    elements.statusText.textContent = "그룹 이름을 입력해주세요.";
    elements.groupNameInput.focus();
    return;
  }

  const nextGroup = {
    id: state.editingGroupId || createId("group"),
    name: groupName,
    raidId: raid.id,
    color: state.groups.find((group) => group.id === state.editingGroupId)?.color || state.draftGroupColor,
    parties: createGroupPartiesFromExisting(raid, state.groups.find((group) => group.id === state.editingGroupId)),
    updatedAt: new Date().toISOString(),
  };

  const existingIndex = state.groups.findIndex((group) => group.id === nextGroup.id);
  if (existingIndex >= 0) {
    state.groups.splice(existingIndex, 1, nextGroup);
  } else {
    state.groups.unshift(nextGroup);
  }

  state.editingGroupId = null;
  state.groupName = "";
  elements.groupNameInput.value = "";
  state.draftGroupColor = "#20252e";
  saveState(false);
  closeGroupModal();
  renderGroupList();
  elements.statusText.textContent = `${nextGroup.name} 그룹을 저장했습니다.`;
}

function editGroup(groupId) {
  openGroupModal(groupId);
}

function deleteGroup(groupId) {
  const group = state.groups.find((item) => item.id === groupId);
  state.groups = state.groups.filter((item) => item.id !== groupId);
  saveState(false);
  renderGroupList();
  elements.statusText.textContent = `${group?.name || "그룹"}을 삭제했습니다.`;
}

function restoreState() {
  const raw = localStorage.getItem(STORAGE_KEY);
  if (!raw) {
    elements.statusText.textContent = "저장된 그룹 구성이 없습니다.";
    return;
  }

  try {
    const saved = JSON.parse(raw);
    state.characters = saved.characters || [];
    state.groups = saved.groups || [];
    state.activeRaidId = saved.activeRaidId || state.activeRaidId;
    state.groupName = saved.groupName || "";
    state.groupView = saved.groupView || "list";
    state.draftGroupColor = saved.draftGroupColor || "#20252e";
    state.parties = saved.parties || createEmptyParties(getActiveRaid());
    elements.groupNameInput.value = state.groupName;
    renderAll();
    elements.statusText.textContent = "저장된 그룹 구성을 불러왔습니다.";
  } catch {
    elements.statusText.textContent = "저장 데이터를 불러올 수 없습니다.";
  }
}

function resetState() {
  localStorage.removeItem(STORAGE_KEY);
  state.characters = [];
  state.groups = [];
  state.groupName = "";
  state.groupView = "list";
  state.editingGroupId = null;
  state.draftGroupColor = "#20252e";
  elements.groupNameInput.value = "";
  state.parties = createEmptyParties(getActiveRaid());
  renderAll();
}

function bindEvents() {
  elements.characterSearchForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    const character = await searchCharacter(elements.characterNameInput.value);
    if (!character) {
      return;
    }

    const exists = state.characters.some((item) => item.originalName === character.originalName);
    if (!exists) {
      const sameInfoCharacter = state.characters.find((item) => isSameCharacterInfo(item, character));
      state.characters.push({
        ...character,
        displayName: sameInfoCharacter?.displayName || character.displayName,
        color: sameInfoCharacter?.color || character.color,
      });
      elements.statusText.textContent = `${character.originalName} 캐릭터를 추가했습니다.`;
    } else {
      elements.statusText.textContent = `${character.originalName} 캐릭터는 이미 추가되어 있습니다.`;
    }
    elements.characterNameInput.value = "";
    renderCharacters();
  });

  elements.raidSelect.addEventListener("change", () => {
    state.activeRaidId = elements.raidSelect.value;
  });

  elements.groupNameInput.addEventListener("input", () => {
    state.groupName = elements.groupNameInput.value;
  });

  elements.saveButton.addEventListener("click", saveState);
  elements.saveGroupButton.addEventListener("click", saveGroup);
  elements.closeGroupModalButton.addEventListener("click", closeGroupModal);
  elements.cancelGroupModalButton.addEventListener("click", closeGroupModal);
  elements.groupModal.addEventListener("click", (event) => {
    if (event.target === elements.groupModal) {
      closeGroupModal();
    }
  });
  elements.saveApiKeyButton.addEventListener("click", saveApiKey);
  elements.refreshCharactersButton.addEventListener("click", refreshCharacters);
  elements.restoreButton.addEventListener("click", restoreState);
  elements.resetButton.addEventListener("click", resetState);
  elements.groupViewButtons.forEach((button) => {
    button.addEventListener("click", () => {
      switchGroupView(button.dataset.groupView);
    });
  });
}

function drawCanvas() {
  const canvas = elements.canvas;
  const context = canvas.getContext("2d");
  const ratio = window.devicePixelRatio || 1;
  canvas.width = window.innerWidth * ratio;
  canvas.height = window.innerHeight * ratio;
  context.scale(ratio, ratio);

  context.clearRect(0, 0, window.innerWidth, window.innerHeight);
  context.strokeStyle = "rgba(215, 180, 106, 0.08)";
  context.lineWidth = 1;

  const gap = 72;
  for (let x = 0; x < window.innerWidth; x += gap) {
    context.beginPath();
    context.moveTo(x, 0);
    context.lineTo(x + window.innerHeight * 0.35, window.innerHeight);
    context.stroke();
  }

  context.strokeStyle = "rgba(95, 191, 180, 0.07)";
  for (let y = 0; y < window.innerHeight; y += gap) {
    context.beginPath();
    context.moveTo(0, y);
    context.lineTo(window.innerWidth, y + window.innerWidth * 0.08);
    context.stroke();
  }
}

async function init() {
  drawCanvas();
  elements.apiKeyInput.value = localStorage.getItem(API_KEY_STORAGE_KEY) || "";
  await loadRaidPresets();
  state.parties = createEmptyParties(getActiveRaid());
  bindEvents();
  renderAll();
  restoreState();
}

window.addEventListener("resize", drawCanvas);
init();
