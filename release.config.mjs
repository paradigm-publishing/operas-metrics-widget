// semantic-release config. cosmiconfig (which semantic-release uses to find
// its config) doesn't accept .jsonc, so this is .mjs to match the team
// convention in `frontends` and to allow real comments + conditional logic.

const NOTE_KEYWORDS = ['BREAKING CHANGE', 'BREAKING CHANGES'];

// A breaking-change note is an upper-case footer token followed by a colon,
// as Conventional Commits defines it. The parser's default pattern ignores
// case and the colon, so body prose such as "breaking changes to the markup"
// would otherwise release a major.
const PARSER_OPTS = {
  noteKeywords: NOTE_KEYWORDS,
  notesPattern: keywords => new RegExp(`^(${keywords}):\\s*(.*)`)
};

// These scopes represent operational work rather than deployable runtime
// changes, so they should never mint a semantic version on their own.
const NON_RELEASING_SCOPES = ['docs*', 'ci*', 'release*'];

// commit-analyzer only falls back to its default rules when no custom rule
// matches, so breaking changes need their own rule.
const RELEASE_RULES = [
  { breaking: true, release: 'major' },
  { type: 'feat', release: 'minor' },
  { type: 'fix', release: 'patch' },
  { type: 'perf', release: 'patch' },
  ...NON_RELEASING_SCOPES.map(scope => ({ scope, release: false }))
];

const isLocalDryRun = process.env.SEMANTIC_RELEASE_LOCAL_DRY_RUN === 'true';

const plugins = [
  [
    '@semantic-release/commit-analyzer',
    {
      preset: 'conventionalcommits',
      parserOpts: PARSER_OPTS,
      releaseRules: RELEASE_RULES
    }
  ],
  [
    '@semantic-release/release-notes-generator',
    {
      preset: 'conventionalcommits',
      parserOpts: PARSER_OPTS
    }
  ]
];

if (!isLocalDryRun) {
  // CI-only side-effects — local dry-runs should be able to compute the
  // next version without npm/GitHub auth or touching the working tree.
  plugins.push(
    ['@semantic-release/changelog', { changelogFile: 'CHANGELOG.md' }],
    // Bump package.json's version but skip the npm publish step.
    // @semantic-release/npm's verifyConditions requires NPM_TOKEN, which
    // we don't have — the workflow uses npm trusted publishing (OIDC) via
    // a separate `npm publish --provenance` step instead.
    ['@semantic-release/npm', { npmPublish: false }],
    [
      '@semantic-release/github',
      {
        failComment: false,
        releasedLabels: false,
        successComment: false
      }
    ],
    // Commit the version bump + CHANGELOG.md back to main. `[skip ci]`
    // prevents the resulting push from triggering another release run.
    [
      '@semantic-release/git',
      {
        assets: ['package.json', 'package-lock.json', 'CHANGELOG.md'],
        message:
          // biome-ignore lint/suspicious/noTemplateCurlyInString: semantic-release resolves these placeholders at release time
          'chore(release): ${nextRelease.version} [skip ci]\n\n${nextRelease.notes}'
      }
    ]
  );
}

export default {
  branches: ['main'],
  // biome-ignore lint/suspicious/noTemplateCurlyInString: semantic-release resolves this placeholder at release time
  tagFormat: 'v${version}',
  plugins
};
