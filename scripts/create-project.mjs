import { access, mkdir, writeFile } from 'node:fs/promises';
import { dirname } from 'node:path';
import { validateDeckContract } from './lib/deck-contract.mjs';

const options = parseArgs(process.argv.slice(2));
const positionals = process.argv.slice(2).filter((arg) => !arg.startsWith('--'));
const slug = String(optionValue('slug', 0) || '').trim();
const title = String(optionValue('title', 1) || '').trim();
const prompt = String(optionValue('prompt', 2) || '').trim();
const force = options.force === 'true' || options.force === true || process.env.npm_config_force === 'true';

if (!slug || !title || !prompt) {
  throw new Error('Usage: node scripts/create-project.mjs --slug <project-slug> --title <title> --prompt <one-line idea>');
}
if (!/^[a-z][a-z0-9-]*$/.test(slug)) {
  throw new Error('Project slug must start with a lowercase letter and contain only lowercase letters, numbers, and hyphens.');
}

const paths = {
  settings: `configs/projects/${slug}.settings.md`,
  content: `content/projects/${slug}.md`,
  deck: `configs/projects/${slug}.deck.json`,
  storyboard: `configs/projects/${slug}.storyboard.json`
};

if (!force) {
  for (const path of Object.values(paths)) {
    if (await exists(path)) throw new Error(`${path} already exists. Pass --force true to overwrite it.`);
  }
}

const deck = createDeck({ title, prompt });
const storyboard = createStoryboard(deck);
const errors = validateDeckContract(deck, storyboard);
if (errors.length) {
  throw new Error(`Generated project contract is invalid:\n- ${errors.join('\n- ')}`);
}

console.log('읽기: 프로젝트 입력값 정리');
await writeProjectFile(paths.settings, settingsMarkdown({ title, prompt }));
console.log(`작성: ${paths.settings}`);
await writeProjectFile(paths.content, contentMarkdown({ title, prompt }));
console.log(`작성: ${paths.content}`);
await writeProjectFile(paths.deck, `${JSON.stringify(deck, null, 2)}\n`);
console.log(`작성: ${paths.deck}`);
await writeProjectFile(paths.storyboard, `${JSON.stringify(storyboard, null, 2)}\n`);
console.log(`작성: ${paths.storyboard}`);
console.log(`Created project scaffold: ${slug}`);

function createDeck({ title, prompt }) {
  return {
    meta: {
      title,
      subtitle: '아이디어에서 시네마틱 웹 발표까지',
      language: 'ko',
      aspectRatio: '16:9',
      theme: 'cinematic-dark',
      durationMinutes: 8,
      audience: '프로젝트 이해관계자, 발표자, AI 에이전트 사용자'
    },
    slides: [
      slide('hero', 'hero', '프로젝트 시작', title, `이 발표는 "${prompt}"라는 아이디어를 관객이 바로 이해하고 기억할 수 있는 하나의 흐름으로 바꾸기 위한 초안이에요.`, { type: 'orb', label: 'idea to deck' }, ['문제의식을 선명하게 잡아요.', '핵심 메시지를 한 문장으로 좁혀요.', '결과물은 웹에서 바로 열 수 있어요.'], '첫 장에서는 왜 이 주제가 지금 중요한지 짧고 선명하게 여세요.'),
      slide('why-now', 'statement', '왜 지금인가요?', '관객이 이미 느끼는 불편에서 출발하세요.', '좋은 발표는 기능 목록이 아니라 공감 가능한 긴장에서 시작해요. 이 장면은 관객이 고개를 끄덕일 만한 현재의 문제를 보여줘야 해요.', { type: 'document', lines: ['현재 상황', '반복되는 불편', '놓치고 있는 기회'] }, ['추상적인 주장보다 실제 장면을 고르세요.', '한 문장으로 갈등을 설명하세요.'], '원본 자료에서 가장 공감 가능한 문제 장면을 찾아 넣으세요.'),
      slide('old-way', 'contrast', '기존 방식', '지금까지의 방식은 너무 많은 수작업을 요구해요.', '아이디어를 발표로 바꾸는 과정은 자료 정리, 구조화, 디자인, 모션, 검증으로 쪼개져요. 대부분의 도구는 이 일을 한 번에 이어 주지 못해요.', { type: 'contrast', left: '흩어진 자료와 수작업', right: '의도에서 완성물까지' }, ['자료는 많은데 구조가 약해요.', '디자인은 마지막에 급하게 붙어요.', '검증은 발표 직전에 몰려요.'], '기존 방식의 피로를 과장하지 말고 실제 작업 흐름으로 설명하세요.'),
      slide('new-loop', 'pipeline', '새로운 흐름', '아이디어가 계약과 장면을 거쳐 발표가 돼요.', 'Astra Deck은 원본 자료를 바로 꾸미지 않아요. 먼저 발표 계약을 만들고, 그다음 모션 계약을 만든 뒤, 브라우저에서 열리는 HTML 발표로 렌더링해요.', { type: 'pipeline', steps: ['아이디어 입력', 'deck spec', 'storyboard', 'HTML 렌더링', 'QA report'] }, ['내용 계약과 모션 계약을 분리해요.', '브라우저는 최종 무대가 돼요.', '검증 가능한 산출물이 남아요.'], '여기서는 내부 구조를 간결하게 보여 주세요.'),
      slide('agent-roles', 'cards', '역할 분리', '좋은 덱은 한 명의 만능 작가보다 여러 관점의 합에 가까워요.', '기획, 비주얼, 모션, 렌더링, QA를 역할로 나누면 AI 에이전트가 추측으로 움직이지 않고 정해진 기준을 따라 작업할 수 있어요.', { type: 'agentCards', agents: ['Deck Planner', 'Visual Director', 'Animation Director', 'HTML Renderer', 'QA Reviewer'] }, ['각 역할은 다른 실패를 잡아요.', '스펙은 협업의 중심이 돼요.', '품질 기준이 반복 가능해져요.'], 'AGENTS.md와 directives 구조를 실제 작업 방식으로 연결해 설명하세요.'),
      slide('proof', 'cinematic', '검증 가능한 완성물', '멋진 결과보다 중요한 건 다시 만들 수 있는 결과예요.', '빌드 리포트와 QA 리포트는 발표가 어떤 입력에서 만들어졌고, 어떤 검증을 통과했으며, 어떤 개선점이 남았는지 보여줘요.', { type: 'motionRings', labels: ['입력', '계약', '렌더링', '검증'] }, ['실행 과정이 보이면 신뢰가 생겨요.', '경고는 다음 개선 작업이 돼요.', 'HTML은 바로 공유할 수 있어요.'], 'Manus식 실행 가시성을 Astra 방식으로 해석하는 장면이에요.'),
      slide('next', 'finale', '다음 단계', '이제 발표는 파일이 아니라 완성 루프가 돼요.', '다음 작업은 원본 자료를 더 깊게 읽고, 각 슬라이드를 하나의 강한 장면으로 다듬고, 브라우저에서 직접 보며 품질을 끌어올리는 거예요.', { type: 'constellation', nodes: ['Idea', 'Narrative', 'Design', 'Motion', 'Build', 'QA'] }, ['초안을 검토하세요.', '핵심 메시지를 더 좁히세요.', '브라우저에서 리듬을 확인하세요.'], '마지막 장은 다음 행동을 명확하게 남기세요.')
    ]
  };
}

function createStoryboard(deck) {
  return {
    global: {
      transition: 'camera-push',
      easing: 'cubic-bezier(.16,1,.3,1)',
      fragmentDelayMs: 90,
      reducedMotion: 'replace transforms with opacity changes'
    },
    presets: ['aura-rise', 'stagger-up', 'camera-push', 'luminous-split', 'pipeline-flow', 'constellation-form', 'quiet-fade'],
    slides: Object.fromEntries(deck.slides.map((slide, index) => [
      slide.id,
      {
        enter: ['aura-rise', 'camera-push', 'luminous-split', 'pipeline-flow', 'stagger-up', 'aura-rise', 'constellation-form'][index] || 'quiet-fade',
        fragments: 'stagger-up',
        exit: index === deck.slides.length - 1 ? 'quiet-fade' : 'camera-push',
        durationMs: index === 0 || index === deck.slides.length - 1 ? 1100 : 950
      }
    ]))
  };
}

function slide(id, layout, kicker, headline, body, visual, fragments, notes) {
  return { id, layout, kicker, headline, body, visual, fragments, notes };
}

function settingsMarkdown({ title, prompt }) {
  return `# ${title} settings

## Audience

- 프로젝트 이해관계자, 발표자, AI 에이전트 사용자

## Goal

- 한 줄 아이디어를 시네마틱 웹 발표로 발전시키는 방향을 잡아요.
- 생성 과정과 검증 결과가 보이는 에이전트형 파이프라인을 보여줘요.

## Tone

- 친근하고 선명한 한국어
- Apple-like keynote 감각
- bullet-heavy 문서형 발표 지양

## Constraints

- 한국어 기본 출력
- 16:9 HTML deck
- speaker notes 포함
- reduced-motion 지원
- 외부 AI API 호출 없음

## Source Prompt

${prompt}
`;
}

function contentMarkdown({ title, prompt }) {
  return `# ${title}

## 원본 아이디어

${prompt}

## 발표 초안 메모

- 관객이 이미 느끼는 문제를 먼저 보여주세요.
- 기능보다 완성 루프를 설명하세요.
- 실행 과정이 보이는 장면을 하나 포함하세요.
- 빌드 리포트와 QA 리포트를 신뢰 장치로 설명하세요.
- 마지막 장은 다음 행동을 구체적으로 남기세요.

## 에이전트 TODO

- Deck Planner: 핵심 메시지를 한 문장으로 줄이세요.
- Visual Director: 각 장면의 대표 오브젝트와 대비 구조를 정하세요.
- Animation Director: reveal, camera push, stagger를 의미 있게 배치하세요.
- QA Reviewer: 긴 문장, 빈 notes, 모션 과잉을 확인하세요.
`;
}

async function writeProjectFile(path, content) {
  await mkdir(dirname(path), { recursive: true });
  await writeFile(path, content, 'utf8');
}

async function exists(path) {
  try {
    await access(path);
    return true;
  } catch {
    return false;
  }
}

function parseArgs(args) {
  const parsed = {};
  for (let index = 0; index < args.length; index += 1) {
    const arg = args[index];
    if (arg.startsWith('--')) {
      const next = args[index + 1];
      parsed[arg.slice(2)] = next && !next.startsWith('--') ? next : true;
      if (next && !next.startsWith('--')) index += 1;
    }
  }
  return parsed;
}

function optionValue(name, positionalIndex) {
  const direct = options[name];
  if (direct && direct !== true && direct !== 'true') return direct;
  const env = process.env[`npm_config_${name}`];
  if (env && env !== 'true') return env;
  return positionals[positionalIndex];
}
