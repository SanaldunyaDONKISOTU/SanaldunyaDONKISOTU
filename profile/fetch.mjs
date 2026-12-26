import fs from 'node:fs';
const cfg = JSON.parse(fs.readFileSync(new URL('config.json', import.meta.url)));
const token = process.env.GITHUB_TOKEN;
if (!token) { console.log('GITHUB_TOKEN yok, veri çekilmedi.'); process.exit(0); }
const query = `query($u:String!){user(login:$u){
 followers{totalCount} issues{totalCount} pullRequests{totalCount}
 contributionsCollection{totalCommitContributions contributionCalendar{totalContributions weeks{contributionDays{date contributionCount}}}}
 repositories(first:100,ownerAffiliations:OWNER,privacy:PUBLIC,isFork:false){totalCount nodes{stargazerCount languages(first:10){edges{size node{name}}}}}}}`;
const res = await fetch('https://api.github.com/graphql', { method: 'POST', headers: { authorization: `bearer ${token}` }, body: JSON.stringify({ query, variables: { u: cfg.username } }) });
const json = await res.json();
if (!res.ok || json.errors) throw new Error(JSON.stringify(json));
const u = json.data.user, c = u.contributionsCollection, lang = {};
for (const r of u.repositories.nodes) for (const e of r.languages.edges) lang[e.node.name] = (lang[e.node.name] || 0) + e.size;
fs.mkdirSync(new URL('data/', import.meta.url), { recursive: true });
fs.writeFileSync(new URL('data/github.json', import.meta.url), JSON.stringify({
 commits: c.totalCommitContributions, prs: u.pullRequests.totalCount, issues: u.issues.totalCount,
 stars: u.repositories.nodes.reduce((a, r) => a + r.stargazerCount, 0), repos: u.repositories.totalCount,
 followers: u.followers.totalCount, total: c.contributionCalendar.totalContributions,
 days: c.contributionCalendar.weeks.flatMap(w => w.contributionDays.map(d => [d.date, d.contributionCount])), lang }));
