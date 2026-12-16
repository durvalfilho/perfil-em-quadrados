// Lê os dados públicos do GitHub (GraphQL) e grava em profile/data/github.json.
import { mkdir, readFile, writeFile } from 'node:fs/promises';

const token = process.env.GITHUB_TOKEN;
if (!token) {
  console.log('Sem GITHUB_TOKEN: nada foi buscado. Os cards usarão os dados já salvos ou dados de exemplo.');
  process.exit(0);
}

const here = new URL('./', import.meta.url);
const { username } = JSON.parse(await readFile(new URL('config.json', here), 'utf8'));

async function gql(query, variables) {
  const res = await fetch('https://api.github.com/graphql', {
    method: 'POST',
    headers: { Authorization: `bearer ${token}`, 'Content-Type': 'application/json', 'User-Agent': username },
    body: JSON.stringify({ query, variables }),
  });
  if (!res.ok) throw new Error(`GitHub respondeu ${res.status}: ${await res.text()}`);
  const json = await res.json();
  if (json.errors) throw new Error(json.errors.map((e) => e.message).join('; '));
  return json.data;
}

const { user } = await gql(
  `query($login: String!) { user(login: $login) {
    followers { totalCount }
    pullRequests { totalCount }
    issues { totalCount }
    contributionsCollection {
      contributionYears
      contributionCalendar { totalContributions weeks { contributionDays { date contributionCount contributionLevel } } }
    }
  } }`,
  { login: username },
);
if (!user) throw new Error(`Usuário ${username} não encontrado.`);

// Commits de todos os anos (a API só aceita janelas de até um ano).
let commits = 0;
for (const year of user.contributionsCollection.contributionYears) {
  const d = await gql(
    `query($login: String!, $from: DateTime!, $to: DateTime!) { user(login: $login) {
      contributionsCollection(from: $from, to: $to) { totalCommitContributions } } }`,
    { login: username, from: `${year}-01-01T00:00:00Z`, to: `${year}-12-31T23:59:59Z` },
  );
  commits += d.user.contributionsCollection.totalCommitContributions;
}

let after = null, stars = 0, repos = 0;
const languages = {};
do {
  const d = await gql(
    `query($login: String!, $after: String) { user(login: $login) {
      repositories(first: 100, after: $after, ownerAffiliations: OWNER, privacy: PUBLIC) {
        totalCount pageInfo { hasNextPage endCursor }
        nodes { isFork stargazerCount languages(first: 30) { edges { size node { name } } } }
      } } }`,
    { login: username, after },
  );
  const page = d.user.repositories;
  repos = page.totalCount;
  for (const r of page.nodes) {
    if (r.isFork) continue;
    stars += r.stargazerCount;
    for (const e of r.languages.edges) languages[e.node.name] = (languages[e.node.name] ?? 0) + e.size;
  }
  after = page.pageInfo.hasNextPage ? page.pageInfo.endCursor : null;
} while (after);

const LEVEL = { NONE: 0, FIRST_QUARTILE: 1, SECOND_QUARTILE: 2, THIRD_QUARTILE: 3, FOURTH_QUARTILE: 4 };
const cal = user.contributionsCollection.contributionCalendar;
const data = {
  commits, pullRequests: user.pullRequests.totalCount, issues: user.issues.totalCount,
  stars, repos, followers: user.followers.totalCount, languages,
  totalContributions: cal.totalContributions,
  days: cal.weeks.flatMap((w) => w.contributionDays)
    .map((d) => ({ date: d.date, count: d.contributionCount, level: LEVEL[d.contributionLevel] })),
};
await mkdir(new URL('data/', here), { recursive: true });
await writeFile(new URL('data/github.json', here), JSON.stringify(data, null, 1) + '\n');
console.log(`Dados salvos: ${data.totalContributions} contribuições, ${commits} commits, ${repos} repositórios públicos.`);
