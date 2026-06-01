const EXAM_SECONDS = 15 * 60;
const WARNING_SECONDS = 5 * 60;
const EXAM_QUESTION_COUNT = 36;
const QUESTION_BANK_SIZE = 100;

const COMMANDS = {
  v: { mark: "↕", name: "上下反転", detail: "同じ段の図形を上下に反転する" },
  h: { mark: "↔", name: "左右反転", detail: "同じ段の図形を左右に反転する" },
  r: { mark: "↻", name: "右90度回転", detail: "同じ段の図形を時計回りに90度回転する" },
  l: { mark: "↺", name: "左90度回転", detail: "同じ段の図形を反時計回りに90度回転する" },
  big: { mark: "＋", name: "拡大", detail: "同じ段の図形を大きくする" },
  small: { mark: "－", name: "縮小", detail: "同じ段の図形を小さくする" },
  sn: { mark: "⇣⇡", name: "下と交換", detail: "同じ段の図形を下の図形と入れ替える" },
  sp: { mark: "⇡⇣", name: "上と交換", detail: "同じ段の図形を上の図形と入れ替える" },
  nx: { mark: "↓×", name: "下の命令を消す", detail: "次の段の命令を取り消す" },
  px: { mark: "×↑", name: "上の命令を消す", detail: "直前に有効だった反転命令を取り消す" },
  dn: { mark: "↷", name: "下の図形を消す", detail: "次の段の図形を削除する" },
  dp: { mark: "↶", name: "上の図形を消す", detail: "前の段の図形を削除する" },
  cv: { mark: "○↕", name: "条件付き上下反転", detail: "丸系の図形なら上下反転する" },
  ch: { mark: "□↔", name: "条件付き左右反転", detail: "角のある図形なら左右反転する" },
  cdn: { mark: "○↷", name: "条件付き下削除", detail: "丸系の図形なら下の図形を削除する" },
  cnx: { mark: "□↓×", name: "条件付き下命令消し", detail: "角のある図形なら下の命令を取り消す" },
  sw: { mark: "⇅", name: "並び替え", detail: "最後に指定された順番へ並び替える" }
};

const SHAPES = ["triangle", "slashCircle", "splitRect", "flag", "cross", "pie", "star", "heart", "pentagon", "corner"];

const COMMAND_PATTERNS = [
  ["v", "h", "dn", "v"],
  ["h", "nx", "v", "dp"],
  ["dn", "v", "h", "px"],
  ["v", "dp", "h", "dn"],
  ["h", "v", "nx", "h"],
  ["px", "v", "dn", "h"],
  ["v", "nx", "h", "dp"],
  ["h", "dn", "v", "px"],
  ["dn", "h", "dp", "v"],
  ["v", "h", "px", "dn"],
  ["nx", "v", "h", "dp"],
  ["h", "dp", "v", "dn"],
  ["v", "px", "h", "dn"],
  ["h", "nx", "dp", "v"],
  ["dn", "px", "v", "h"],
  ["v", "dn", "nx", "h"],
  ["dp", "h", "px", "v"],
  ["nx", "dn", "h", "v"],
  ["h", "px", "dn", "v"],
  ["v", "h", "nx", "dp"],
  ["dp", "v", "h", "nx"],
  ["h", "dn", "px", "v"],
  ["nx", "h", "v", "dn"],
  ["v", "dp", "nx", "h"],
  ["px", "dn", "h", "v"],
  ["dn", "nx", "v", "h"],
  ["h", "v", "dp", "px"],
  ["v", "px", "dn", "h"],
  ["dp", "nx", "h", "v"],
  ["h", "px", "v", "dn"]
];

const ORDER_PATTERNS = [
  null,
  [2, 1, 3, 0],
  [3, 2, 1, 0],
  null,
  [1, 3, 0, 2],
  [2, 0, 3, 1],
  null,
  [0, 2, 1, 3],
  [3, 0, 2, 1],
  [1, 0, 2, 3],
  [2, 3, 0, 1],
  null,
  [0, 3, 1, 2],
  [1, 2, 3, 0],
  [3, 1, 0, 2]
];

const CATEGORY_DEFS = [
  {
    key: "transform",
    label: "図形の変化・回転",
    patterns: [
      ["v", "h", "r", "l"],
      ["r", "v", "big", "h"],
      ["small", "h", "l", "v"],
      ["h", "big", "r", "small"],
      ["v", "l", "h", "r"],
      ["big", "small", "v", "h"]
    ],
    orders: [null]
  },
  {
    key: "order",
    label: "位置・順番の変更",
    patterns: [
      ["sn", "h", "sp", "v"],
      ["v", "sn", "sp", "h"],
      ["r", "sp", "sn", "l"],
      ["h", "sp", "sn", "v"],
      ["sn", "sp", "r", "h"],
      ["v", "sp", "sn", "h"]
    ],
    orders: [[2, 1, 3, 0], [3, 2, 1, 0], [1, 3, 0, 2], [2, 0, 3, 1], [0, 2, 1, 3]]
  },
  {
    key: "debug",
    label: "消去・無効化",
    patterns: [
      ["h", "nx", "v", "dp"],
      ["dn", "v", "h", "px"],
      ["v", "dp", "h", "dn"],
      ["px", "v", "dn", "h"],
      ["nx", "dn", "h", "v"],
      ["h", "px", "dn", "v"],
      ["v", "h", "nx", "dp"],
      ["dp", "v", "h", "nx"]
    ],
    orders: [null, [3, 0, 2, 1], [1, 0, 2, 3]]
  },
  {
    key: "conditional",
    label: "条件付き命令",
    patterns: [
      ["cv", "h", "cdn", "v"],
      ["ch", "cnx", "r", "v"],
      ["v", "cv", "sn", "ch"],
      ["cdn", "sp", "cv", "h"],
      ["cnx", "v", "ch", "dn"],
      ["r", "cdn", "cv", "h"],
      ["ch", "sp", "cnx", "l"],
      ["cv", "dn", "sn", "ch"]
    ],
    orders: [null, [2, 3, 0, 1], [3, 1, 0, 2]]
  }
];

function clone(value) {
  return JSON.parse(JSON.stringify(value));
}

function makeShape(seed, offset) {
  return {
    type: SHAPES[(seed * 7 + offset * 3) % SHAPES.length],
    flipX: (seed + offset) % 4 === 0 || seed % 17 === offset,
    flipY: (seed + offset * 2) % 5 === 0 || seed % 19 === offset,
    rotation: 0,
    size: 1,
    deleted: false
  };
}

function shapeName(shape) {
  const names = {
    triangle: "三角形",
    slashCircle: "斜線入り円",
    splitRect: "分割四角",
    flag: "折れ線形",
    cross: "十字形",
    pie: "欠けた円",
    star: "星形",
    heart: "ハート",
    pentagon: "五角形",
    corner: "角形"
  };
  const state = [
    shape.flipX ? "左右反転" : "",
    shape.flipY ? "上下反転" : "",
    shape.rotation ? `${shape.rotation}度回転` : "",
    shape.size > 1 ? "拡大" : "",
    shape.size < 1 ? "縮小" : ""
  ].filter(Boolean).join("・");
  return `${names[shape.type]}${state ? `(${state})` : ""}`;
}

function isRoundShape(shape) {
  return ["slashCircle", "pie", "heart"].includes(shape.type);
}

function isAngularShape(shape) {
  return !isRoundShape(shape);
}

function findNext(items, index) {
  for (let i = index + 1; i < items.length; i += 1) {
    if (!items[i].deleted) return i;
  }
  return -1;
}

function findPrev(items, index) {
  for (let i = index - 1; i >= 0; i -= 1) {
    if (!items[i].deleted) return i;
  }
  return -1;
}

function applyCommands(shapes, commands) {
  const items = clone(shapes);
  const steps = [];
  const transformHistory = [];
  let skipNextCommand = false;

  commands.forEach((command, index) => {
    if (skipNextCommand) {
      steps.push(`${index + 1}段目: 直前の命令で、この命令は取り消し`);
      skipNextCommand = false;
      return;
    }

    if (command === "v" || command === "h" || command === "r" || command === "l" || command === "big" || command === "small") {
      if (!items[index].deleted) {
        transformHistory.push({ index, before: clone(items[index]), command });
        if (command === "v") items[index].flipY = !items[index].flipY;
        if (command === "h") items[index].flipX = !items[index].flipX;
        if (command === "r") items[index].rotation = (items[index].rotation + 90) % 360;
        if (command === "l") items[index].rotation = (items[index].rotation + 270) % 360;
        if (command === "big") items[index].size = 1.18;
        if (command === "small") items[index].size = 0.82;
        steps.push(`${index + 1}段目: ${COMMANDS[command].name}を実行`);
      } else {
        steps.push(`${index + 1}段目: 図形がないため変化なし`);
      }
      return;
    }

    if (command === "sn" || command === "sp") {
      const target = command === "sn" ? findNext(items, index) : findPrev(items, index);
      if (target >= 0) {
        [items[index], items[target]] = [items[target], items[index]];
        steps.push(`${index + 1}段目: ${COMMANDS[command].name}を実行`);
      } else {
        steps.push(`${index + 1}段目: 入れ替える図形なし`);
      }
      return;
    }

    if (command === "cv" || command === "ch" || command === "cdn" || command === "cnx") {
      const current = items[index];
      const matches = !current.deleted && (command === "cv" || command === "cdn" ? isRoundShape(current) : isAngularShape(current));
      if (!matches) {
        steps.push(`${index + 1}段目: 条件を満たさないためスキップ`);
        return;
      }
      if (command === "cv") {
        transformHistory.push({ index, before: clone(items[index]), command });
        items[index].flipY = !items[index].flipY;
        steps.push(`${index + 1}段目: 丸系なので上下反転`);
        return;
      }
      if (command === "ch") {
        transformHistory.push({ index, before: clone(items[index]), command });
        items[index].flipX = !items[index].flipX;
        steps.push(`${index + 1}段目: 角のある図形なので左右反転`);
        return;
      }
      if (command === "cdn") {
        const target = findNext(items, index);
        if (target >= 0) items[target].deleted = true;
        steps.push(`${index + 1}段目: 丸系なので下の図形を削除`);
        return;
      }
      if (command === "cnx") {
        skipNextCommand = true;
        steps.push(`${index + 1}段目: 角のある図形なので下の命令を取り消す`);
        return;
      }
    }

    if (command === "nx") {
      skipNextCommand = true;
      steps.push(`${index + 1}段目: 下の命令を取り消す`);
      return;
    }

    if (command === "px") {
      const last = transformHistory.pop();
      if (last) {
        items[last.index] = last.before;
        steps.push(`${index + 1}段目: 直前の反転命令を取り消す`);
      } else {
        steps.push(`${index + 1}段目: 取り消せる反転命令なし`);
      }
      return;
    }

    if (command === "dn") {
      const target = findNext(items, index);
      if (target >= 0) {
        items[target].deleted = true;
        steps.push(`${index + 1}段目: 下の図形を削除`);
      } else {
        steps.push(`${index + 1}段目: 下に図形がないため削除なし`);
      }
      return;
    }

    if (command === "dp") {
      const target = findPrev(items, index);
      if (target >= 0) {
        items[target].deleted = true;
        steps.push(`${index + 1}段目: 上の図形を削除`);
      } else {
        steps.push(`${index + 1}段目: 上に図形がないため削除なし`);
      }
    }
  });

  return {
    slots: items.map((item) => (item.deleted ? { empty: true } : item)),
    steps
  };
}

function applyOrder(slots, order) {
  return order ? order.map((index) => clone(slots[index])) : clone(slots);
}

function enforceCommandPositions(commands) {
  const safe = [...commands];
  const last = safe.length - 1;

  if (safe[0] === "sp") {
    const target = safe.findIndex((command, index) => index > 0 && command !== "sn");
    if (target > 0) {
      [safe[0], safe[target]] = [safe[target], safe[0]];
    } else {
      safe[0] = "h";
    }
  }

  if (safe[last] === "sn") {
    let target = -1;
    for (let index = last - 1; index >= 0; index -= 1) {
      if (safe[index] !== "sp") {
        target = index;
        break;
      }
    }
    if (target >= 0) {
      [safe[last], safe[target]] = [safe[target], safe[last]];
    } else {
      safe[last] = "v";
    }
  }

  if (safe[0] === "sp") safe[0] = "h";
  if (safe[last] === "sn") safe[last] = "v";
  return safe;
}

function signature(slots) {
  return slots.map((item) => (item.empty ? "empty" : `${item.type}:${item.flipX ? 1 : 0}:${item.flipY ? 1 : 0}:${item.rotation || 0}:${item.size || 1}`)).join("|");
}

function transformMatrix(shape) {
  const rotation = ((shape.rotation || 0) % 360 + 360) % 360;
  const fx = shape.flipX ? -1 : 1;
  const fy = shape.flipY ? -1 : 1;
  const rotations = {
    0: [1, 0, 0, 1],
    90: [0, -1, 1, 0],
    180: [-1, 0, 0, -1],
    270: [0, 1, -1, 0]
  };
  const [a, b, c, d] = rotations[rotation] || rotations[0];
  return [a * fx, b * fy, c * fx, d * fy];
}

function multiplyMatrix(left, right) {
  const [a, b, c, d] = left;
  const [e, f, g, h] = right;
  return [a * e + b * g, a * f + b * h, c * e + d * g, c * f + d * h];
}

const SYMMETRY = {
  identity: [[1, 0, 0, 1]],
  horizontal: [[1, 0, 0, 1], [-1, 0, 0, 1]],
  halfTurn: [[1, 0, 0, 1], [-1, 0, 0, -1]],
  rectangleLine: [[1, 0, 0, 1], [-1, 0, 0, 1], [1, 0, 0, -1], [-1, 0, 0, -1]],
  all: [
    [1, 0, 0, 1],
    [0, -1, 1, 0],
    [-1, 0, 0, -1],
    [0, 1, -1, 0],
    [-1, 0, 0, 1],
    [1, 0, 0, -1],
    [0, 1, 1, 0],
    [0, -1, -1, 0]
  ]
};

function symmetryGroup(type) {
  if (type === "circle" || type === "cross") return SYMMETRY.all;
  if (type === "splitRect") return SYMMETRY.rectangleLine;
  if (type === "slashCircle") return SYMMETRY.halfTurn;
  if (type === "triangle" || type === "star" || type === "heart" || type === "pentagon") return SYMMETRY.horizontal;
  return SYMMETRY.identity;
}

function visualShapeSignature(shape) {
  if (shape.empty) return "empty";
  const matrix = transformMatrix(shape);
  const candidates = symmetryGroup(shape.type)
    .map((symmetry) => multiplyMatrix(matrix, symmetry).join(","))
    .sort();
  return `${shape.type}:${shape.size || 1}:${candidates[0]}`;
}

function visualSignature(slots) {
  return slots.map(visualShapeSignature).join("|");
}

function firstFilledIndex(slots) {
  return slots.findIndex((item) => !item.empty);
}

function lastFilledIndex(slots) {
  for (let i = slots.length - 1; i >= 0; i -= 1) {
    if (!slots[i].empty) return i;
  }
  return -1;
}

function alterStack(stack, mode, seed) {
  const copy = clone(stack);
  const first = firstFilledIndex(copy);
  const last = lastFilledIndex(copy);
  if (mode === 0 && first >= 0) copy[first].flipX = !copy[first].flipX;
  if (mode === 1 && last >= 0) copy[last].flipY = !copy[last].flipY;
  if (mode === 2 && first >= 0) copy[first] = { empty: true };
  if (mode === 3) copy[(seed + 1) % copy.length] = makeShape(seed + 5, 1);
  if (mode === 4 && first >= 0 && last >= 0 && first !== last) [copy[first], copy[last]] = [copy[last], copy[first]];
  if (mode === 5 && copy.length >= 4) [copy[1], copy[2]] = [copy[2], copy[1]];
  if (mode === 6 && first >= 0) copy[first].rotation = ((copy[first].rotation || 0) + 90) % 360;
  if (mode === 7 && last >= 0) copy[last].size = copy[last].size === 1 ? 0.82 : 1;
  if (mode > 7) copy[mode % copy.length] = makeShape(seed + mode, mode % 4);
  return copy;
}

function fallbackStack(stack, seed, attempt) {
  const copy = clone(stack);
  const target = attempt % copy.length;
  const shape = makeShape(seed + attempt * 11, attempt % 4);
  shape.rotation = [0, 90, 180, 270][Math.floor(attempt / 3) % 4];
  shape.flipX = attempt % 2 === 0;
  shape.flipY = attempt % 3 === 0;
  shape.size = [1, 0.82, 1.18][attempt % 3];
  copy[target] = shape;
  if (attempt % 5 === 0 && copy.length >= 4) {
    const other = (target + 2) % copy.length;
    [copy[target], copy[other]] = [copy[other], copy[target]];
  }
  return copy;
}

function shuffle(items) {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

function buildQuestion(seed, categoryDef = null, localIndex = seed) {
  const def = categoryDef || CATEGORY_DEFS[seed % CATEGORY_DEFS.length];
  const shapes = [0, 1, 2, 3].map((offset) => makeShape(seed + Math.floor(seed / COMMAND_PATTERNS.length), offset));
  const commands = enforceCommandPositions(def.patterns[localIndex % def.patterns.length]);
  const order = def.orders[(seed + localIndex) % def.orders.length];
  const solved = applyCommands(shapes, commands);
  const finalStack = applyOrder(solved.slots, order);
  const orderStep = order ? `最後に全体を「${order.map((index) => index + 1).join("・")}」の順に並び替える` : "";
  const choices = [{ stack: finalStack, correct: true }];
  const seen = new Set([visualSignature(finalStack)]);
  let mode = 0;

  while (choices.length < 5 && mode < 80) {
    const candidate = alterStack(finalStack, mode, seed + choices.length);
    const sig = visualSignature(candidate);
    if (!seen.has(sig)) {
      choices.push({ stack: candidate, correct: false });
      seen.add(sig);
    }
    mode += 1;
  }

  let fallback = 0;
  while (choices.length < 5 && fallback < 200) {
    const candidate = fallbackStack(finalStack, seed + choices.length, fallback);
    const sig = visualSignature(candidate);
    if (!seen.has(sig)) {
      choices.push({ stack: candidate, correct: false });
      seen.add(sig);
    }
    fallback += 1;
  }

  const shuffledChoices = shuffle(choices);
  const answer = shuffledChoices.findIndex((choice) => choice.correct);

  return {
    id: `q${String(seed + 1).padStart(3, "0")}`,
    category: def.label,
    title: "命令を上から順に処理",
    text: "命令表にしたがって、左の図形へ上から順に命令を実行した結果を選びなさい。",
    shapes,
    commands,
    order,
    choices: shuffledChoices,
    answer,
    explanation: `${solved.steps.join(" → ")}${orderStep ? ` → ${orderStep}` : ""}。したがって、上から順に「${finalStack.map((item) => (item.empty ? "空白" : shapeName(item))).join("、")}」です。`
  };
}

const baseQuestions = CATEGORY_DEFS.flatMap((def, categoryIndex) =>
  Array.from({ length: QUESTION_BANK_SIZE / CATEGORY_DEFS.length }, (_, localIndex) =>
    buildQuestion(categoryIndex * 100 + localIndex, def, localIndex)
  )
);

function selectBalancedQuestions() {
  const perCategory = EXAM_QUESTION_COUNT / CATEGORY_DEFS.length;
  return shuffle(
    CATEGORY_DEFS.flatMap((def) => shuffle(baseQuestions.filter((question) => question.category === def.label)).slice(0, perCategory))
  );
}

let questions = selectBalancedQuestions();

const app = document.querySelector("#app");

const state = {
  current: 0,
  answers: {},
  startedAt: Date.now(),
  timerId: null
};

function cloneTemplate(selector) {
  return document.querySelector(selector).content.cloneNode(true);
}

function shapeMarkup(shape) {
  const fx = shape.flipX ? -1 : 1;
  const fy = shape.flipY ? -1 : 1;
  const rotation = shape.rotation || 0;
  const size = shape.size || 1;
  return `<span class="cmd-shape ${shape.type}" style="--fx:${fx};--fy:${fy};--rot:${rotation}deg;--size:${size}"></span>`;
}

function stackMarkup(stack, small = false) {
  return `<div class="shape-stack ${small ? "small" : ""}">
    ${stack.map((shape) => `<div class="shape-cell">${shape.empty ? "" : shapeMarkup(shape)}</div>`).join("")}
  </div>`;
}

function commandBadge(command) {
  return `<span class="cmd-badge cmd-${command}">${COMMANDS[command].mark}</span>`;
}

function renderProblemVisual(question) {
  const commandKeys = [...new Set(question.commands)];
  return `
    <div class="command-layout">
      <section class="command-problem" aria-label="問題図形と命令">
        <h3>問題</h3>
        <div class="command-rows">
          ${question.shapes
            .map(
              (shape, index) => `
                <div class="command-row">
                  <div class="shape-cell">${shapeMarkup(shape)}</div>
                  <span class="command-arrow">←</span>
                  ${commandBadge(question.commands[index])}
                </div>
              `
            )
            .join("")}
        </div>
      </section>
      <section class="command-legend" aria-label="命令表">
        <h3>命令表</h3>
        ${commandKeys
          .map(
            (key) => `
              <div class="legend-row">
                ${commandBadge(key)}
                <div><strong>${COMMANDS[key].name}</strong><span>${COMMANDS[key].detail}</span></div>
              </div>
            `
          )
          .join("")}
      </section>
      ${
        question.order
          ? `<section class="order-panel" aria-label="並び替え命令">
              <h3>最後の命令</h3>
              <div class="legend-row order-row">
                ${commandBadge("sw")}
                <div><strong>${question.order.map((index) => index + 1).join("・")} の順に並び替える</strong><span>空白になった段もその位置のまま並び替える</span></div>
              </div>
            </section>`
          : ""
      }
    </div>
  `;
}

function renderChoice(choice, index) {
  return `
    <span class="choice-content command-choice-content">
      <strong>${String.fromCharCode(65 + index)}</strong>
      ${stackMarkup(choice.stack, true)}
    </span>
  `;
}

function route() {
  const hash = window.location.hash || "#exam";
  clearInterval(state.timerId);

  if (hash.startsWith("#review")) {
    renderReview();
    return;
  }

  if (hash === "#result") {
    renderResult();
    return;
  }

  renderExam();
}

function renderExam() {
  app.replaceChildren(cloneTemplate("#exam-template"));
  state.timerId = setInterval(updateTimer, 1000);
  paintQuestion();
  updateTimer();

  app.querySelector("[data-choice-form]").addEventListener("change", (event) => {
    state.answers[questions[state.current].id] = Number(event.target.value);
  });
  app.querySelector("[data-prev]").addEventListener("click", goPrev);
  app.querySelector("[data-next]").addEventListener("click", goNext);
  app.querySelector("[data-reset]").addEventListener("click", resetExam);
}

function paintQuestion() {
  const question = questions[state.current];
  app.querySelector("[data-current-question]").textContent = state.current + 1;
  app.querySelector("[data-progress-text]").textContent = `${state.current + 1} / ${questions.length}`;
  app.querySelector("[data-progress-bar]").style.width = `${((state.current + 1) / questions.length) * 100}%`;
  app.querySelector("[data-question-text]").textContent = question.text;
  app.querySelector("[data-question-visual]").innerHTML = renderProblemVisual(question);

  const form = app.querySelector("[data-choice-form]");
  form.replaceChildren();

  question.choices.forEach((choice, index) => {
    const id = `${question.id}-${index}`;
    const label = document.createElement("label");
    label.className = "choice visual-choice command-choice";
    label.htmlFor = id;
    label.innerHTML = `
      <input id="${id}" type="radio" name="answer" value="${index}" />
      ${renderChoice(choice, index)}
    `;
    form.append(label);
  });

  const selected = state.answers[question.id];
  if (selected !== undefined) {
    form.querySelector(`input[value="${selected}"]`).checked = true;
  }

  app.querySelector("[data-prev]").disabled = state.current === 0;
  app.querySelector("[data-next]").textContent =
    state.current === questions.length - 1 ? "回答して終了する" : "次へ進む";
}

function goNext() {
  if (state.current >= questions.length - 1) {
    window.location.hash = "#result";
    return;
  }
  state.current += 1;
  paintQuestion();
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function goPrev() {
  if (state.current === 0) return;
  state.current -= 1;
  paintQuestion();
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function resetExam() {
  questions = selectBalancedQuestions();
  state.current = 0;
  state.answers = {};
  state.startedAt = Date.now();
  window.location.hash = "#exam";
  if (app.querySelector("[data-choice-form]")) {
    paintQuestion();
    updateTimer();
  }
}

function updateTimer() {
  const elapsed = Math.floor((Date.now() - state.startedAt) / 1000);
  const left = EXAM_SECONDS - elapsed;
  const absLeft = Math.max(0, left);
  const minutes = String(Math.floor(absLeft / 60)).padStart(2, "0");
  const seconds = String(absLeft % 60).padStart(2, "0");
  const timer = app.querySelector(".floating-timer");
  const timeTarget = app.querySelector("[data-time-left]");
  const statusTarget = app.querySelector("[data-time-status]");

  if (!timer || !timeTarget || !statusTarget) return;

  timeTarget.textContent = `${minutes}:${seconds}`;
  if (left <= 0) {
    timer.dataset.timerState = "over";
    statusTarget.textContent = "終了してください";
  } else if (left <= WARNING_SECONDS) {
    timer.dataset.timerState = "warning";
    statusTarget.textContent = "残り5分以内";
  } else {
    timer.dataset.timerState = "safe";
    statusTarget.textContent = "";
  }
}

function getScore() {
  const correct = questions.filter((question) => state.answers[question.id] === question.answer).length;
  return {
    correct,
    total: questions.length,
    percent: Math.round((correct / questions.length) * 100)
  };
}

function renderResult() {
  app.replaceChildren(cloneTemplate("#result-template"));
  const score = getScore();
  const meter = app.querySelector(".score-meter");
  meter.style.setProperty("--score-deg", `${score.percent * 3.6}deg`);
  app.querySelector("[data-score-percent]").textContent = `${score.percent}%`;
  app.querySelector("[data-result-message]").textContent = `${score.correct} / ${score.total}問正解。${resultMessage(score.percent)}`;

  const list = app.querySelector("[data-result-list]");
  questions.forEach((question, index) => {
    const selected = state.answers[question.id];
    const isCorrect = selected === question.answer;
    const row = document.createElement("article");
    row.className = "result-row";
    row.innerHTML = `
      <span class="result-badge ${isCorrect ? "correct" : "wrong"}">${isCorrect ? "正解" : "復習"}</span>
      <div>
        <h3>問${index + 1} ${question.title}</h3>
        <p>${question.category} / あなたの回答: ${selectedText(question, selected)}</p>
      </div>
      <a class="primary-link" href="#review-${question.id}">解説</a>
    `;
    list.append(row);
  });

  app.querySelector("[data-review-all]").addEventListener("click", () => {
    window.location.hash = "#review";
  });
  app.querySelector("[data-retry]").addEventListener("click", resetExam);
}

function resultMessage(percent) {
  if (percent >= 80) return "普通レベルのCAB命令表をかなり安定して処理できています。取り消し命令も落ち着いて追えています。";
  if (percent >= 60) return "基本の処理順はつかめています。命令取消と図形削除を分けて追うとさらに安定します。";
  return "まずは上から順番に、反転・命令取消・図形削除をメモしながら確認しましょう。解説で処理順を見直してください。";
}

function renderReview() {
  app.replaceChildren(cloneTemplate("#review-template"));
  const list = app.querySelector("[data-review-list]");
  questions.forEach((question, index) => {
    const selected = state.answers[question.id];
    const isCorrect = selected === question.answer;
    const card = document.createElement("article");
    card.className = "review-card";
    card.id = `review-${question.id}`;
    card.innerHTML = `
      <div class="review-meta">
        <span>問${index + 1}</span>
        <span>${question.category}</span>
        <span class="${isCorrect ? "correct-text" : "wrong-text"}">${isCorrect ? "正解" : "要復習"}</span>
      </div>
      <h2>${question.title}</h2>
      <p class="question-text">${question.text}</p>
      <div class="answer-block">
        <div class="answer-box">
          <span class="answer-label">あなたの回答</span>
          <p>${selectedText(question, selected)}</p>
        </div>
        <div class="answer-box">
          <span class="answer-label">正解</span>
          <p class="correct-text">${selectedText(question, question.answer)}</p>
        </div>
        <div class="answer-box">
          <span class="answer-label">解説</span>
          <p>${question.explanation}</p>
        </div>
      </div>
    `;
    list.append(card);
  });

  const targetId = window.location.hash.replace("#", "");
  if (targetId.startsWith("review-")) {
    requestAnimationFrame(() => {
      document.getElementById(targetId)?.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  }
}

function selectedText(question, selected) {
  if (selected === undefined) return "未回答";
  const choice = question.choices[selected];
  if (!choice) return "未回答";
  return choice.stack.map((item) => (item.empty ? "空白" : shapeName(item))).join(" / ");
}

window.addEventListener("hashchange", route);
route();
