# ConversationAI
[Try the Turkish demo](https://oyku-portfolio.vercel.app/conversation/)

Angular 20 and TypeScript dashboard with a ratings chart, search across customer and agent messages, sentiment filtering, empty states and retry handling. All eight records are fictional. Built with AI assistance.

## Run locally
From this directory with Node 22.12+ and .NET 9 SDK installed, run:
1. npm ci
2. npm run build
3. dotnet run --project Server --no-launch-profile --urls http://localhost:5193

Open http://localhost:5193. The local ASP.NET Core API loads ../conversation/data.json into in-memory SQLite. The Vercel deployment uses ../api/conversations.js instead. Both serve GET /api/conversations as arrays of customer, subject, message, reply and rating.

## Model limits
The three training lines in main.ts are equal-length token samples for a multinomial Naive Bayes baseline with uniform priors and add-one smoothing. Equal denominators cancel in log space. Ties and unknown messages default to neutral. Only customer text is scored. This tiny demonstration cannot reliably interpret negation, irony or unseen vocabulary. Customer scores are independent of sentiment.

## Checks
The original dataset averages 3.4/5. Filtering Olumsuz returns three tickets. Searching kargo within those results leaves one ticket with a score of 2. A search for xyz clears the chart and detail.
