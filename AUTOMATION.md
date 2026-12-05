# BodhaTimes automated pilot publisher

This scheduled workflow checks the official Press Information Bureau (PIB) India press-release RSS feed three times daily (08:00, 14:00 and 20:00 IST). For up to three eligible new releases per run, it fetches the source page, asks Gemini to create original summaries in English, Malayalam and Hindi, and commits the three language versions to `content/articles/`. The existing website reads those Markdown files automatically.

## One-time setup required

1. Create a Google AI Studio API key for Gemini. Review the provider's current free-tier limits, terms and data handling before use; API access may be rate-limited or become chargeable.
2. In GitHub open **Settings → Secrets and variables → Actions → New repository secret**.
3. Set the secret name to `GEMINI_API_KEY` and paste the key into the secret value. Never put the key in a source file, public issue, or chat.
4. Open **Actions** and enable workflows if GitHub asks.
5. Run **BodhaTimes automated publishing → Run workflow** once to test. Scheduled runs then happen three times daily.

## Pilot-stage safeguards and limitations

- Current feed allowlist contains only PIB India press releases. This is an official government-information source, not a balanced cross-section of independent news.
- The workflow publishes original AI-generated summaries and links to the official source. It does not republish full articles, photographs or videos.
- It skips a list of sensitive subjects and items with insufficient source material. These automated filters are imperfect; they cannot guarantee factual accuracy or legal compliance.
- AI output is not independently fact-checked. The site owner remains responsible for corrections, takedowns, monitoring and applicable law. Review the site regularly; pause the workflow if any error appears.
- Do not use this pilot automation for allegations, elections, communal issues, crime, court matters, health/medical advice, financial advice, disasters or breaking-news emergencies.
- No analytics or visitor-tracking code is added by this workflow.
- This workflow requires a Gemini API key. GitHub Actions may be available at no charge within account limits, but model API usage is subject to Google's current terms and quotas.
- To pause automatic publication, go to **Actions → BodhaTimes automated publishing → … → Disable workflow**.

## Current source

PIB official RSS directory: https://www.pib.gov.in/ViewRss.aspx?lang=1&reg=1
