# Öykü Kaya · Engineering portfolio

[Portfolio](https://oyku-portfolio.vercel.app/) · [ConversationAI demo](https://oyku-portfolio.vercel.app/conversation/) · [Dashboard source and setup](dashboard/README.md)

A Turkish-language portfolio with an English CV, project walkthroughs and an interactive customer support dashboard.

## Review the engineering work

- [Angular components](dashboard/main.ts) filter conversations, calculate ratings and [classify Turkish messages](dashboard/model.ts) with a small Naive Bayes baseline.
- [ASP.NET Core](dashboard/Server/Program.cs) serves 36 synthetic records from an in-memory SQLite database for local development.
- [Vercel function](api/conversations.js) exposes the same data contract in the hosted demo.
- [Hotel Management](hotel-management.html) and [VisionAI](vision-ai.html) include screenshots and a video walkthrough.

## Preview

Run `python -m http.server 8000` from the repository root and visit http://localhost:8000 for the static pages. The dashboard needs an API. Follow the [dashboard instructions](dashboard/README.md) to run it separately.

After changing TypeScript, run `npm ci` and `npm run build` in `dashboard/` and include the updated bundle in the deployment.
