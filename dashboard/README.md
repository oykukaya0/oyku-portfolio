# ConversationAI | Support analytics

[Open the live dashboard](https://oyku-portfolio.vercel.app/conversation/) · [Portfolio](https://oyku-portfolio.vercel.app/)

A Turkish-language Angular 20 dashboard for triaging customer requests. Select a day in the volume chart, narrow the list to negative messages and open a conversation. Inspect the words behind the prediction, change the resolution status or export all matching rows as CSV.

## Implementation

- [Angular components](main.ts) use signals and computed values to keep metrics, charts, pagination and filtered results in sync. The [template](panel.html) uses native dialogs and keyboard-operable chart controls.
- [Domain logic](model.ts) separates Turkish text processing, filters and CSV serialization from the UI. A small Naive Bayes classifier uses curated vocabulary. It can miss negation, sarcasm and unfamiliar words. Its accuracy has not been evaluated on real customers.
- The [hosted API](../api/conversations.js) and [local ASP.NET Core API](Server/Program.cs) share 36 fictional records. The local server uses in-memory SQLite. Status changes stay in the current browser and are never sent to a shared database.
- Angular AOT compilation, the Angular linker and esbuild produce the static bundle in [conversation](../conversation). Fonts and icons are served locally.

## Run locally

Use Node.js 24 and the .NET 9 SDK. From the repository root run

~~~sh
cd dashboard
npm ci
npm test
npm run build
dotnet run --project Server --no-launch-profile --urls http://localhost:5193
~~~

Open http://localhost:5193/conversation/index.html. Run the build again after editing Angular files. Commit the generated bundle alongside the source for Vercel deployment.

[Tests](test.mjs) run with the Node test runner and require no browser or network.
