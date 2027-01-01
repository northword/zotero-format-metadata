import contryJson from "../../utils/country-by-capital-city.json";
import { DataLoader } from "../../utils/data-loader";
import { getPref } from "../../utils/prefs";
import { convertToRegex, escapeRegex, functionWords } from "../../utils/str";
import { defineRule } from "./rule-base";

/** =============================  Special Words Begin  ============================= */

export const chemElements = [
  "H",
  "He",
  "Li",
  "Be",
  "B",
  "C",
  "N",
  "O",
  "F",
  "Ne",
  "Na",
  "Mg",
  "Al",
  "Si",
  "P",
  "S",
  "Cl",
  "Ar",
  "K",
  "Ca",
  "Sc",
  "Ti",
  "V",
  "Cr",
  "Mn",
  "Fe",
  "Co",
  "Ni",
  "Cu",
  "Zn",
  "Ga",
  "Ge",
  "As",
  "Se",
  "Br",
  "Kr",
  "Rb",
  "Sr",
  "Y",
  "Zr",
  "Nb",
  "Mo",
  "Tc",
  "Ru",
  "Rh",
  "Pb",
  "Ag",
  "Cd",
  "In",
  "Sn",
  "Sb",
  "Te",
  "I",
  "Xe",
  "Cs",
  "Ba",
  "La",
  "Hf",
  "Ta",
  "W",
  "Re",
  "Os",
  "Ir",
  "Pt",
  "Au",
  "Hg",
  "Tl",
  "Pb",
  "Bi",
  "Po",
  "At",
  "Rn",
  "Fr",
  "Ra",
  "Ac",
  "Rf",
  "Db",
  "Sg",
  "Bh",
  "Hs",
  "Mt",
  "Ds",
  "Rg",
  "Cn",
  "Nh",
  "Fl",
  "Mc",
  "Lv",
  "Ts",
  "Og",
  "La",
  "Ce",
  "Pr",
  "Nd",
  "Pm",
  "Sm",
  "Eu",
  "Gd",
  "Tb",
  "Dy",
  "Ho",
  "Er",
  "Tm",
  "Yb",
  "Lu",
  "Ac",
  "Th",
  "Pa",
  "U",
  "Np",
  "Pu",
  "Am",
  "Cm",
  "Bk",
  "Cf",
  "Es",
  "Fm",
  "Md",
  "No",
  "Lr",
];

// unshift 'Be' for function word 'be'
const _chemElements = chemElements.filter(e => !["Be"].includes(e));

const geographyWords = [
  "Asia",
  "Europe",
  "Africa",
  "North America",
  "South America",
  "Asian",
  "European",
  "African",
  "American",
  "Oceania",
  "Antarctica",
  "Pacific Ocean",
  "Atlantic Ocean",
  "Indian Ocean",
  "Arctic Ocean",
  "Mediterranean",
  "Tibetan Plateau",
  "Yangtze River",
  "Yangtze",
  "Beijing–Tianjin–Hebei",
  "Yellow River",
  "Huang He",
];

const dateWords = [
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
  "Sunday",
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

const plantWords = [
  "Mercury",
  "Venus",
  "Earth",
  "Mars",
  "Jupiter",
  "Saturn",
  "Uranus",
  "Neptune",
  "Pluto",
];

const brands = [
  "Apple",
  "Microsoft",
  "Google",
  "Amazon",
  "Alibaba",
  "Tencent",
  "Facebook",
  "Twitter",
  "Instagram",
  "YouTube",
  "Netflix",
  "Spotify",
  "Tidal",
  "Inc",
  "Ltd",
];

const localityWords = [
  "north",
  "south",
  "east",
  "west",
  "northern",
  "southern",
  "eastern",
  "western",
  "southeast",
  "southwest",
  "northwest",
  "northeast",
  "southeastern",
  "southwestern",
  "northwestern",
  "northeastern",

  // 其他后可以跟地名等的虚词，虽不是方位词，但在此一并列出
  "over",
];

const chinaCapitals = [
  "Beijing",
  "Tianjin",
  "Shijiazhuang",
  "Taiyuan",
  "Hohhot",
  "Shenyang",
  "Changchun",
  "Harbin",
  "Shanghai",
  "Nanjing",
  "Hangzhou",
  "Hefei",
  "Fuzhou",
  "Nanchang",
  "Jinan",
  "Zhengzhou",
  "Wuhan",
  "Changsha",
  "Guangzhou",
  "Nanning",
  "Haikou",
  "Chongqing",
  "Chengdu",
  "Guiyang",
  "Kunming",
  "Lhasa",
  "Xi’an",
  "Lanzhou",
  "Xining",
  "Yinchuan",
  "Urumqi",
  "Hong Kong",
  "Macao",
];

const worldCities = [
  "New York",
  "Los Angeles",
  "San Francisco",
  "Chicago",
  "Miami", // United States
  "London", // United Kingdom
  "Paris", // France
  "Berlin",
  "Munich", // Germany
  "Rome",
  "Milan", // Italy
  "Madrid",
  "Barcelona", // Spain
  "Amsterdam", // Netherlands
  "Brussels", // Belgium
  "Vienna", // Austria
  "Zurich", // Switzerland
  "Moscow",
  "Saint Petersburg", // Russia
  "Istanbul", // Turkey
  "Dubai",
  "Abu Dhabi", // United Arab Emirates
  "Doha", // Qatar
  "Riyadh", // Saudi Arabia
  "Tel Aviv", // Israel
  "Singapore", // Singapore
  "Tokyo",
  "Osaka",
  "Kyoto", // Japan
  "Seoul",
  "Busan", // South Korea
  "Bangkok", // Thailand
  "Jakarta", // Indonesia
  "Kuala Lumpur", // Malaysia
  "Manila", // Philippines
  "Hanoi",
  "Ho Chi Minh City", // Vietnam
  "Sydney",
  "Melbourne", // Australia
  "Auckland", // New Zealand
  "Toronto",
  "Vancouver",
  "Montreal", // Canada
  "Mexico City", // Mexico
  "São Paulo",
  "Rio de Janeiro", // Brazil
  "Buenos Aires", // Argentina
  "Lima", // Peru
  "Cape Town",
  "Johannesburg", // South Africa
];

const contriesAndCities = [
  ...contryJson.flatMap(c => Object.values(c)).filter(v => v !== null) as string[],
  ...chinaCapitals,
  ...worldCities,
];

const specialWords = [
  ...brands,
  ...geographyWords,
  ...dateWords,
  ...contriesAndCities,
  ...plantWords,
]
  .map(v => escapeRegex(v));

const specialWordsPattern = specialWords.join("|");

/** =============================  Special Words End  ============================= */

/**
 * To sentence case
 * The code is modified from Zotero.Utilities.sentenceCase.
 * AGPL v3.0 license.
 * @see https://github.com/zotero/utilities/pull/26
 * @see https://github.com/zotero/utilities/pull/27
 */
export function toSentenceCase(text: string, locale: string = "en-US") {
  const preserve = [] as any[]; // northword: add for tsc
  const allcaps = text === text.toLocaleUpperCase(locale);

  // sub-sentence start
  text.replace(/([.?!]\s+)(<[^>]+>)?(\p{Lu})/gu, (match, end, markup, char, i) => {
    markup = markup || "";
    // We expect to keep the regular expression unchanged to maintain consistency with
    // Zotero's built-in version, even though it includes redundant capture groups.
    /* eslint-disable-next-line regexp/no-unused-capturing-group */
    if (!/(\p{Lu}\.){2,}$/u.test(text.substring(0, i + 1))) {
      // prevent "U.S. Taxes" from starting a new sub-sentence
      preserve.push({ start: i + end.length + markup.length, end: i + end.length + markup.length + char.length });
    }
    return match; // northword patch: make tsc happy
  });

  // protect leading capital
  // patched to https://github.com/zotero/utilities/pull/31/files
  text.replace(/^([“"‘']?)(<[^>]+>)?(\p{Lu})/gu, (match, prefix, markup, char, offset) => {
    markup = markup || "";
    preserve.push({ start: offset + prefix.length + markup.length, end: offset + prefix.length + markup.length + char.length });
    return match; // northword patch: make tsc happy
  });

  // protect nocase
  text.replace(/<span class="nocase">.*?<\/span>|<nc>.*?<\/nc>/gi, (match, i) => {
    preserve.push({ start: i, end: i + match.length, description: "nocase" });
    return match; // northword patch: make tsc happy
  });

  // northword patch https://github.com/northword/zotero-format-metadata/issues/383
  // protect content inside specific formatting tags (i, b, em, strong, sup, sub)
  text.replace(/<(i|b|em|strong|sup|sub)(?:\s[^>]*)?>.*?<\/\1>/gi, (match, tagName, offset) => {
    preserve.push({ start: offset, end: offset + match.length, description: "protected-formatting-tag" });
    return match;
  });

  // mask html tags with characters so the sentence-casing can deal with them as simple words
  let masked = text.replace(/<[^>]+>/g, (match, i) => {
    preserve.push({ start: i, end: i + match.length, description: "markup" });
    return "\uFFFD".repeat(match.length);
  });

  masked = masked
    .replace(/[;:]\uFFFD*\s+\uFFFD*A\s/g, match => match.toLocaleLowerCase(locale))
    .replace(/[–—]\uFFFD*(?:\s+\uFFFD*)?A\s/g, match => match.toLocaleLowerCase(locale))
    // words, compound words, and acronyms (latter also catches U.S.A.)
    .replace(/([\u{FFFD}\p{L}\p{N}]+([\u{FFFD}\p{L}\p{N}\p{Pc}]*))|(\s(\p{Lu}+\.){2,})?/gu, (word) => {
      if (allcaps)
        return word.toLocaleLowerCase(locale);

      const unmasked = word.replace(/\uFFFD/g, "");

      if (unmasked.length === 1) {
        return unmasked === "A"
          ? word.toLocaleLowerCase(locale)
          : word;
      }

      // inner capital somewhere
      if (/.\p{Lu}/u.test(unmasked)) {
        return word;
      }

      // identifiers or allcaps
      if (/^\p{L}+\p{N}[\p{L}\p{N}]*$/u.test(unmasked) || /^[\p{Lu}\p{N}]+$/u.test(unmasked)) {
        return word;
      }

      // northword patch: 支持化学元素识别
      if (_chemElements.includes(word)) {
        return word;
      }

      return word.toLocaleLowerCase(locale);
    })

    // northword patch: 支持月、周、国家城市、大洲大洋等专有名词
    .replace(
      new RegExp(
        `\\b(?:${functionWords.join("|")}|${localityWords.join("|")})\\s+(${specialWordsPattern})\\b`,
        "gi",
      ),
      (match, specialWord) => {
        return match.replace(
          specialWord,
          specialWords.find(word => word.toLocaleLowerCase(locale) === specialWord.toLocaleLowerCase(locale)) ?? specialWord,
        );
      },
    );

  for (const { start, end } of preserve) {
    masked = masked.substring(0, start) + text.substring(start, end) + masked.substring(end);
  }

  return masked;
}

interface Options {
  data?: { search: string; replace: string }[];
}

export function toSearchRegex(search: string) {
  if (search.startsWith("/") && /\/[gimy]*$/.test(search))
    return convertToRegex(search, "g");

  return new RegExp(`(?<![A-Za-z0-9])${escapeRegex(search)}(?![A-Za-z0-9])`, "gi");
}

export function keepOriginalTitle(language: string, disabledLanguagesList: string) {
  const normalizedLanguage = language.toLowerCase();
  return disabledLanguagesList
    .split(",")
    .map(item => item.trim().toLowerCase())
    .filter(Boolean)
    .some(item => normalizedLanguage === item || normalizedLanguage.startsWith(`${item}-`));
}

function createCorrectTitleSentenceCaseRule(targetItemField: "title" | "shortTitle" | "bookTitle" | "proceedingsTitle") {
  return defineRule<Options>({
    id: `correct-${targetItemField}-sentence-case`,
    scope: "field",
    targetItemField,
    fieldMenu: {
      l10nID: "rule-correct-title-sentence-case-menu-field",
    },
    async apply({ item, options, debug }) {
      const lang = item.getField("language") || "en-US";
      let title = item.getField(targetItemField, false, true);
      const disabledLanguagesList = getPref("rule.correct-title-sentence-case.disabled-languages") || "zh";
      title = keepOriginalTitle(lang, disabledLanguagesList)
        ? title
        : toSentenceCase(title, lang);

      const data = options.data;
      if (data) {
        data.forEach((term) => {
          // Replace all the occurrences, not only the first one.
          // @see https://github.com/northword/zotero-format-metadata/issues/462
          const search = toSearchRegex(term.search);
          const replaced = title.replace(search, term.replace);
          if (replaced !== title) {
            title = replaced;
            debug(`[title] Hit custom term: `, term.search);
          }
        });
      }

      item.setField(targetItemField, title);
    },

    async prepare() {
      const customTermFilePath = getPref("rule.correct-title-sentence-case.custom-term-path");
      if (customTermFilePath) {
        return {
          data: await DataLoader.load("csv", customTermFilePath, {
            headers: ["search", "replace"],
          }),
        };
      }
      else {
        return {};
      }
    },
  });
}

export const CorrectTitleSentenceCase = createCorrectTitleSentenceCaseRule("title");
export const CorrectShortTitleSentenceCase = createCorrectTitleSentenceCaseRule("shortTitle");
export const CorrectBookTitleSentenceCase = createCorrectTitleSentenceCaseRule("bookTitle");
export const CorrectProceedingsTitleSentenceCase = createCorrectTitleSentenceCaseRule("proceedingsTitle");
