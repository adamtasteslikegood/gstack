import { defineHost, GBRAIN_RESOLVERS, preambleToolGlossary } from './define-host';

// Pi discovers ~/.pi/agent/skills recursively. Render outside .pi/skills to
// avoid advertising the development checkout as a second project install.
const PI_TOOLS = '**Pi tools:** Bash, Read, Edit and Write mean `bash`, `read`, `edit` and `write`. Use `bash` for Grep and Glob. For AskUserQuestion, ask in chat and wait. There is no built-in plan mode or Agent tool: never substitute inline checks for a required child audit. Shipping is unsupported on Pi. For Skill, read the installed SKILL.md (continue with offset if truncated). Users invoke skills as `/skill:gstack-review`.';

export default defineHost({
  name: 'pi',
  displayName: 'Pi',
  globalRoot: '.pi/agent/skills/gstack',
  localSkillRoot: '.pi/skills/gstack',
  hostSubdir: '.pi-cli',
  generation: { generateMetadata: false, skipSkills: ['ship'] },
  frontmatter: {
    mode: 'allowlist',
    keepFields: ['name', 'description'],
    nameMatchesDirectory: true,
    descriptionLimit: 1024,
    descriptionLimitBehavior: 'error',
    conditionalFields: [
      { if: { manual_only: true }, add: { 'disable-model-invocation': true } },
    ],
  },
  // The install root contains runtime files, not the git checkout. Resolve
  // upgrades through the marker written by setup.
  pathRewrites: [
    { from: 'if [ -d "$HOME/.claude/skills/gstack/.git" ]', to: 'if _SRC=$(cat "$HOME/.pi/agent/skills/gstack/.source-path" 2>/dev/null) && [ -n "$_SRC" ] && [ -e "$_SRC/.git" ]' },
    { from: 'elif [ -d "$HOME/.claude/skills/gstack" ]; then\n  INSTALL_TYPE="vendored-global"\n  INSTALL_DIR="$HOME/.claude/skills/gstack"', to: 'elif _SRC=$(cat "$HOME/.pi/agent/skills/gstack/.source-path" 2>/dev/null) && [ -n "$_SRC" ] && [ -d "$_SRC" ] && [ ! -e "$_SRC/.git" ]; then\n  INSTALL_TYPE="vendored-global"\n  INSTALL_DIR="$_SRC"' },
    { from: 'INSTALL_DIR="$HOME/.claude/skills/gstack"', to: 'INSTALL_DIR="$_SRC"' },
    { from: '${HOME}/.claude/skills/gstack', to: '${HOME}/.pi/agent/skills/gstack' },
    { from: '$HOME/.claude/skills/gstack', to: '$HOME/.pi/agent/skills/gstack' },
    { from: '~/.claude/skills/gstack', to: '~/.pi/agent/skills/gstack' },
    { from: '.claude/skills/gstack', to: '.pi/agent/skills/gstack' },
    { from: '.claude/skills/review', to: '.pi/agent/skills/gstack/review' },
    { from: '.claude/skills', to: '.pi/agent/skills' },
    { from: 'CLAUDE.md', to: 'AGENTS.md' },
  ],
  toolRewrites: preambleToolGlossary(PI_TOOLS),
  suppressedResolvers: ['REVIEW_ARMY', ...GBRAIN_RESOLVERS],
});
