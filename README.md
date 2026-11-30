# COVID-19 Global Analysis

An interactive data visualization course project exploring reported COVID-19 cases and deaths across 104 countries from January 2020 through February 2021. Flask serves the pages and a JSON endpoint, and D3.js renders the treemap.

## Screenshots

**Global treemap · February 2021**

![Global COVID-19 treemap with all continents selected](screenshots/treemap-global.png)

**Europe treemap · October 2020**

![COVID-19 treemap filtered to Europe for October 2020](screenshots/treemap-europe.png)

**Home page**

![COVID Insights home page with an overview of the project](screenshots/home.png)

## Explore the treemap

- Select a month and optionally filter by continent.
- Each tile represents a country. The layout uses the square root of reported cases to reduce the size gap between the largest and smallest tiles.
- Color moves from blue to red as reported deaths increase relative to reported cases. The scale is recalculated for the current selection.
- Hover for country statistics, click for more detail, and zoom or pan to inspect smaller tiles.

## Run locally

From the project directory, run these commands with Python 3 installed.

```sh
python -m venv .venv
```

Activate the environment with `.\.venv\Scripts\Activate.ps1` in Windows PowerShell or `source .venv/bin/activate` on macOS or Linux, then run:

```sh
python -m pip install -r requirements.txt
python app/app.py
```

Open http://127.0.0.1:5000 and select **Visualization**. The browser needs internet access to load D3.js 7.8.5 from cdnjs. The application requires a running Flask server. GitHub Pages serves static files and cannot run the server.

The contact page is a classroom demo. Submissions are held in memory until the server restarts and no email is sent.

## Data

`data/covid_monthly_data.json` contains 14 month entries. Each record includes a country, continent, reported case and death counts, and population. The submission does not identify the original data source or redistribution terms. Confirm both before making the repository public.
