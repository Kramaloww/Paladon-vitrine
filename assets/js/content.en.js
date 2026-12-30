// English texts rendered by site.js. Everything else is written directly in en/index.html.
// Same order and ids as content.fr.js. `features`: [screenshot, title, text].
const APPS = [
  { id: 'lifeline', name: 'Lifeline', job: 'Daily life and money',
    title: 'Know where you stand, first thing.', lead: 'What you have left until payday, what is due this week, what needs doing. One page, read in a minute.',
    features: [
      ['accueil', 'Your day on one page', 'What is left to live on until payday, this week’s direct debits, your tasks and the habits you are keeping.'],
      ['budget', 'Where the money goes', 'Every expense is sorted into its category and compared with your average over the last three months.'],
      ['patrimoine', 'Everything you own', 'Current accounts, savings and investments on a single curve, month after month.'],
      ['habitudes', 'What you want to keep up', 'Reading, sport, the restaurant budget: you tick off the day, the streak counts itself.']],
    link: ['finsight', 'You enter your investments here, once. Finsight reads and analyses them.'] },
  { id: 'finsight', name: 'Finsight', job: 'The stock market, analysed',
    title: 'Understand what the market is doing.', lead: 'Indices, sectors and your investments on the same screen. Finsight watches and explains; it never places an order.',
    features: [
      ['accueil', 'The session at a glance', 'The major indices, then your investments compared with the CAC 40 over a year.'],
      ['cours', 'One stock, its whole history', 'From today’s session to the last five years, with your holdings and favourites close at hand.'],
      ['secteurs', 'What is up, what is down', 'Each sector over the day, the week or the month. Tap a bar to see the stocks behind it.'],
      ['graphiques', 'The chart workshop', 'Candlesticks, moving averages, RSI, MACD: indicators are computed by tested code, never by the AI.']],
    link: ['lifeline', 'Finsight watches a price. When it crosses your threshold, Lifeline alerts you on your phone.'] },
  { id: 'mindform', name: 'Mindform', job: 'Ideas, connected',
    title: 'Your ideas end up meeting.', lead: 'You write a note, you mention another one: the link draws itself. Little by little, a map of what is on your mind appears.',
    features: [
      ['notes', 'All your notes in one place', 'Sorted into folders, found with a search. Next to the list, the map already shows what connects them.'],
      ['note', 'Write first, tidy up later', 'A note shows the ones that mention it. From there, the AI on your machine can imagine a project that brings them together.'],
      ['graphe', 'The map of your notes', 'Each dot is a note, each line a link you wrote. Wander through it with a mouse or a finger.'],
      ['veille', 'A news feed that sorts for you', 'Your sources are checked three times a day. You keep only what feeds your ideas.']],
    link: ['lifeline', 'The same account as Lifeline: sign in once and your notes are there.'] },
  { id: 'operator', name: 'Operator', job: 'AI agents, under control',
    title: 'Hand a task to an agent. Stay in charge.', lead: 'You describe the work, you follow the agent live, you stop it whenever you like.',
    features: [
      ['accueil', 'What you have left', 'Quotas, usage by model and the state of your projects, before you start the next mission.'],
      ['missions', 'Nothing is merged without you', 'An agent always works in its own copy of the project. When it is done, it hands you a proposal to review.'],
      ['mission', 'Every step in plain sight', 'What the agent reads, what it changes and why: the log is written as it works.']],
    link: ['lifeline', 'Operator sees no banking data: what is in Lifeline stays in Lifeline.'] },
]
// Services called by each application, checked in the code on 2026-12-30:
// [name, what it is for, what is sent ('' = nothing personal), optional]
const API = {
  lifeline: [
    ['Enable Banking', 'Current account transactions and balances', 'read requests, once your bank has agreed', 1],
    ['Yahoo Finance', 'Value of your investments', 'the symbol or ISIN of the security'],
    ['Open-Meteo', 'Weather', 'the chosen city, then its coordinates'],
    ['RSS feeds', 'News', ''],
    ['Hugging Face', 'Arena’s AI leaderboard', ''],
    ['iCal calendar', 'Your calendar’s appointments', 'the calendar’s private address, sent to its host', 1],
    ['ESPN', 'Fixtures, results and standings', 'the date and the team or competition'],
    ['PandaScore', 'Esports matches', 'the key and the team you follow', 1],
    ['Lichess', 'Chess games', 'the player’s FIDE ID'],
    ['Twitch', 'Live channels', 'the key and the channel names', 1],
    ['The Odds API', 'Odds for simulated bets', 'the key and the competition names', 1],
    ['Google News', 'News about a player before a simulated bet', 'the name of the player or tournament'],
    ['Web Push', 'Notifications on your phone', 'the message, end-to-end encrypted', 1],
    ['Discord', 'Notifications in a channel', 'the text of the message, with or without amounts', 1],
  ],
  finsight: [
    ['Yahoo Finance', 'Prices, history and indices', 'the symbol or ISIN of the security'],
    ['Finnhub', 'News about a stock', 'the key and the stock’s symbol', 1],
    ['OpenFIGI', 'Exchanges where a security is listed', 'the ISIN of the security'],
    ['Wikidata', 'ISIN of a favourite stock', 'the stock’s symbol'],
    ['Euronext', 'ISIN, when Wikidata does not have it', 'the stock’s symbol'],
  ],
  mindform: [['RSS feeds', 'News: about thirty sources, which you can change', '']],
  operator: [
    ['Claude', 'The agent that carries out the mission', 'the instructions and the project files it reads'],
    ['GitHub', 'State of the projects and proposals to review', 'the branch written by the agent'],
    ['Leonardo', 'Remaining credits and latest images', 'the key', 1],
  ],
}
const UI = {
  discover: 'Discover', next: 'Continue with', by: 'by Paladon', optional: 'Optional', gets: 'Receives', getsNothing: 'Receives nothing personal',
  personal: 'A personal, non-commercial project.', legal: 'Legal notice', legalUrl: 'legal-notice.html',
}
