// Short, ungraded programs. The prompts invite a prediction before replay.
// Only show a case's hint while the code still matches the original program.
function practice(unit, {action, prompt, code, hint}) {
  return {
    module: 'pandas-' + unit, tab: 'Tables', action, prompt, hint,
    code: 'import pandas as pd\n' + code
  };
}

export const pandasCases = {
  'pd-tables': practice(1, {
    action: 'Match shelf labels',
    prompt: 'The counts arrive in reverse order. Which count will go on shelf A?',
    code: `shelves = pd.DataFrame(
    {"item": ["pens", "clips"]}, index=["A", "B"]
)
counts = pd.Series([8, 3], index=["B", "A"])
shelves["left"] = counts
print(shelves)`,
    hint: 'Compare the row labels in counts and shelves. Follow label A through the assignment.'
  }),
  'pd-inspect': practice(1, {
    action: 'Check a sample',
    prompt: 'If the first two hikes have distances, can you trust the entire distance column?',
    code: `hikes = pd.DataFrame({
    "trail": ["Pine", "Lake", "Pass", "Mill"],
    "km": [4, 7, None, 5]
})
sample = hikes.head(2)
seen = sample.count()
all_seen = hikes.count()
print(hikes.shape, all_seen.to_dict())`,
    hint: 'Compare seen and all_seen. The shape counts every row. count() counts observed entries in each column.'
  }),
  'pd-columns': practice(2, {
    action: 'Compare brackets',
    prompt: 'Which selection keeps a column axis even though it contains only one column?',
    code: `races = pd.DataFrame({
    "lane": [3, 6, 1],
    "time": [14, 12, 15]
})
times = races["time"]
table = races[["time"]]
print(times.shape, table.shape)`,
    hint: 'Compare the types and shapes of times and table. Look for a list of names inside the brackets.'
  }),
  'pd-loc-iloc': practice(2, {
    action: 'Slice a route',
    prompt: 'If both slices say 1:3, which stops will each one include?',
    code: `route = pd.DataFrame(
    {"stop": ["Oak", "Elm", "Ash", "Fir"]},
    index=[1, 3, 5, 7]
)
labels = route.loc[1:3]
places = route.iloc[1:3]
print(labels.index.tolist(), places.index.tolist())`,
    hint: 'Read the printed row labels for loc, including the last label. Count from position zero for iloc and stop before position three.'
  }),
  'pd-filter': practice(3, {
    action: 'Combine two filters',
    prompt: 'Which boats have at least three seats and are available today?',
    code: `boats = pd.DataFrame({
    "id": ["A", "B", "C", "D"],
    "seats": [2, 4, 3, 5],
    "ready": [True, False, True, True]
})
room = boats["seats"] >= 3
eligible = room & boats["ready"]
choices = boats.loc[eligible]
print(choices["id"].tolist())`,
    hint: 'Follow the same row label across room and eligible. Look for a boat that passes only the seat check.'
  }),
  'pd-modify': practice(4, {
    action: 'Update a stock list',
    prompt: 'Which columns will survive in the stock report, and will the original table change?',
    code: `stock = pd.DataFrame({
    "part": ["nut", "bolt"],
    "start": [8, 5], "used": [3, 1]
})
report = stock.copy()
report["left"] = report["start"] - report["used"]
report = report.rename(columns={"part": "item"})
report = report.drop(columns=["start", "used"])
print(report)`,
    hint: 'Step across each assignment to report. Switch back to stock to check which table still has the starting quantities.'
  }),
  'pd-missing': practice(5, {
    action: 'Compare rain records',
    prompt: 'What happens to average rainfall if you treat a missing reading as a dry day?',
    code: `rain = pd.Series([0, None, 6], name="mm")
gaps = rain.isna()
assumed_dry = rain.fillna(0)
averages = pd.Series({
    "observed": rain.mean(),
    "filled": assumed_dry.mean()
})
print(averages)`,
    hint: 'Compare the first two entries in gaps. Count the observations used by each mean before deciding whether the fill is justified.'
  }),
  'pd-duplicates': practice(6, {
    action: 'Spot repeat scans',
    prompt: 'A ticket can be scanned at two gates. Which rows look repeated if you ignore the gate?',
    code: `scans = pd.DataFrame({
    "ticket": [7, 7, 7, 9],
    "gate": ["in", "in", "out", "in"]
})
by_ticket = scans.duplicated(subset=["ticket"])
by_scan = scans.duplicated(subset=["ticket", "gate"])
compare = scans.assign(ticket_only=by_ticket,
                       both=by_scan)
print(compare)`,
    hint: 'Compare the two flags for the exit scan. Each check marks later occurrences of a key it has already seen.'
  }),
  'pd-sort': practice(7, {
    action: 'Rank a tied finish',
    prompt: 'Two runners tie for first. Which rank will the next runner receive under each rule?',
    code: `race = pd.DataFrame({
    "bib": ["P", "Q", "R", "S"],
    "sec": [14, 12, 12, 17]
})
finish = race.sort_values("sec", kind="stable")
finish["place"] = finish["sec"].rank(method="min")
finish["dense"] = finish["sec"].rank(method="dense")
print(finish)`,
    hint: 'Follow each bib and its original row label through the sort. Compare how min and dense count the places occupied by a tie.'
  }),
  'pd-text': practice(8, {
    action: 'Normalize part codes',
    prompt: 'Which codes refer to A-7 if spacing at the ends and letter case do not matter?',
    code: `codes = pd.Series([" a-7 ", "A-7", "A7", None])
trimmed = codes.str.strip()
standard = trimmed.str.upper()
matches = standard.str.fullmatch("A-7", na=False)
print(matches.tolist())`,
    hint: 'Compare A7 with A-7 after each step. The hyphen is part of the code. Inspect how na=False handles the absent code.'
  }),
  'pd-types': practice(9, {
    action: 'Parse distances',
    prompt: 'Which distances become missing during conversion, and which were missing from the start?',
    code: `log = pd.DataFrame({"km": ["2.5", "?", None, "0"]})
log["present"] = log["km"].notna()
log["number"] = pd.to_numeric(log["km"], errors="coerce")
log["gap"] = log["number"].isna()
print(log)`,
    hint: 'For each gap, inspect the original text and the present flag. A recorded zero is still a measurement.'
  }),
  'pd-transform': practice(10, {
    action: 'Convert time units',
    prompt: 'What will happen to a duration if its unit has no conversion factor?',
    code: `times = pd.DataFrame({
    "value": [2, 45, 1],
    "unit": ["min", "sec", "hr"]
})
factors = {"min": 60, "sec": 1}
scale = times["unit"].map(factors)
times["seconds"] = times["value"] * scale
print(times)`,
    hint: 'Match each unit to its scale before the multiplication. Try adding a factor for hours in the temporary copy.'
  }),
  'pd-groupby': practice(11, {
    action: 'Group garden plots',
    prompt: 'Where do the plants from the unlabeled plot go when you group by plot?',
    code: `garden = pd.DataFrame({
    "plot": ["B", "A", None, "B"],
    "plants": [4, 6, 3, 1]
})
named = garden.groupby("plot")["plants"].sum()
all_plots = garden.groupby("plot", dropna=False)
totals = all_plots["plants"].sum()
print(named.sum(), totals.sum())`,
    hint: 'Compare the group labels in named and totals. Check which sum reconciles with the number of plants in garden.'
  }),
  'pd-aggregate': practice(12, {
    action: 'Count library visits',
    prompt: 'How many visits, recorded card numbers and different known cards are there at each branch?',
    code: `visits = pd.DataFrame({
    "branch": ["N", "N", "N", "S", "S"],
    "card": ["K2", "K2", None, "K3", "K4"]
})
cards = visits.groupby("branch")["card"]
summary = cards.agg(["size", "count", "nunique"])
print(summary)`,
    hint: 'Trace the three visits at N. Check when the missing card and the repeated card stop contributing to the count.'
  }),
  'pd-merge': practice(13, {
    action: 'Count matching pairs',
    prompt: 'Two guides and two hikes share zone A. How many pairs will a merge produce there?',
    code: `hikes = pd.DataFrame({
    "zone": ["A", "A", "B"],
    "trail": ["Oak", "Pine", "Lake"]
})
guides = pd.DataFrame({
    "zone": ["A", "A", "C"],
    "guide": ["Pia", "Kai", "Mia"]
})
pairs = hikes.merge(guides, on="zone", how="inner")
print(pairs)`,
    hint: 'For each hike, find every guide with the same zone. Compare that list with the pairs table and check zones B and C.'
  }),
  'pd-concat': practice(13, {
    action: 'Stack field notes',
    prompt: 'Which columns and row labels will survive when the two crews record different measurements?',
    code: `east = pd.DataFrame({"site": ["E"], "wind": [9]})
west = pd.DataFrame({"site": ["W"], "rain": [3]})
stacked = pd.concat([east, west])
shared = pd.concat([east, west], join="inner")
print(stacked)
print(shared)`,
    hint: 'Compare the columns in stacked and shared. Check whether either operation assigns fresh row labels to the crews.'
  }),
  'pd-reshape': practice(14, {
    action: 'Follow a reading',
    prompt: 'Where will the evening reading for room B land when times become rows?',
    code: `wide = pd.DataFrame({
    "room": ["A", "B"], "am": [18, 16], "pm": [21, 19]
})
long = wide.melt(id_vars="room", var_name="time",
                 value_name="temp")
again = long.pivot(index="room", columns="time",
                   values="temp")
print(again)`,
    hint: 'Use the pair of labels room and time to locate a reading. Follow that pair back through the pivot.'
  }),
  'pd-dates': practice(15, {
    action: 'Order calendar days',
    prompt: 'Will sorting day-first text put the visits in calendar order?',
    code: `visits = pd.Series(["02/03/2025", "19/02/2025",
                    "31/02/2025"])
as_text = visits.sort_values()
dates = pd.to_datetime(visits, format="%d/%m/%Y",
                       errors="coerce")
by_day = dates.sort_values()
print(by_day)`,
    hint: 'Use the row labels to compare the two orders. Check how the calendar parser represents an impossible day in February.'
  }),
  'pd-categories': practice(16, {
    action: 'Order a release',
    prompt: 'Which version comes first in alphabetical order and which comes first in the release cycle?',
    code: `stage = pd.Series(["beta", "draft", "live", "beta"])
alphabetic = stage.sort_values()
cycle = pd.CategoricalDtype(
    ["draft", "beta", "live"], ordered=True
)
typed = stage.astype(cycle)
release = typed.sort_values()
print(release.tolist())`,
    hint: 'Compare alphabetic and release. Find the line that assigns a meaning to the order of the words.'
  }),
  'pd-files': practice(17, {
    action: 'Read a tiny CSV',
    prompt: 'Which read preserves the leading zeros on each locker code?',
    code: `from io import StringIO
csv = "locker,level\\n007,2\\n018,3\\n"
inferred = pd.read_csv(StringIO(csv))
schema = {"locker": "string"}
specified = pd.read_csv(StringIO(csv), dtype=schema)
exported = specified.to_csv(index=False)
print(exported)`,
    hint: 'Compare locker values and types before inspecting the exported text. StringIO lets each read start at the beginning of the same text.'
  }),
  'pd-eda': practice(18, {
    action: 'Challenge an average',
    prompt: 'Which summary changes more when a single long wait is included?',
    code: `minutes = pd.Series([4, 5, 5, 6, 60], name="wait")
typical = minutes.agg(["mean", "median"])
shorter = minutes[minutes < 60]
comparison = shorter.agg(["mean", "median"])
print(typical)
print(comparison)`,
    hint: 'Compare both summaries and count how many waits each includes. What evidence would justify excluding the longest wait?'
  }),
  'pd-messy': practice(19, {
    action: 'Audit sensor logs',
    prompt: 'If valid humidity ranges from 0 to 100, which readings need investigation?',
    code: `log = pd.DataFrame({
    "sensor": ["A", "B", "C", "D", "E"],
    "raw": ["0", "?", "41", "150", None]
})
log["pct"] = pd.to_numeric(log["raw"], errors="coerce")
valid = log["pct"].between(0, 100)
accepted = log[valid]
inspect = log[~valid]
print(len(accepted) + len(inspect), len(log))`,
    hint: 'Compare raw and pct in inspect. Distinguish missing input, a failed conversion and an out-of-range value. Account for every sensor.'
  }),
  'pd-capstone': practice(20, {
    action: 'Reconcile trip totals',
    prompt: 'Which trips contribute to each route total, and can you account for every excluded row?',
    code: `trips = pd.DataFrame({
    "route": ["A", "B", "A", "B", "C"],
    "km": [5, 4, 3, -1, None]
})
trips["include"] = trips["km"].ge(0)
kept = trips[trips["include"]]
review = trips[~trips["include"]]
totals = kept.groupby("route")["km"].sum()
print(len(trips), len(kept), len(review))
print(kept["km"].sum(), totals.sum())`,
    hint: 'Check the row counts and distance sums separately. Explain why a route with no included trips differs from one with a recorded distance of zero.'
  })
};

export function pandasCase(lesson) {
  if (!Object.hasOwn(pandasCases, lesson?.id)) return null;
  const spec = pandasCases[lesson.id];
  return lesson.module === spec.module ? spec : null;
}
