import { createContext, useContext, useEffect, useMemo } from 'react';
import { useSelector } from 'react-redux';
import dayjs from 'dayjs';
import usePersistedState from '../util/usePersistedState';

import af from '../../assets/locales/af.json'; import 'dayjs/locale/af';
import ar from '../../assets/locales/ar.json'; import 'dayjs/locale/ar';
import az from '../../assets/locales/az.json'; import 'dayjs/locale/az';
import bg from '../../assets/locales/bg.json'; import 'dayjs/locale/bg';
import bn from '../../assets/locales/bn.json'; import 'dayjs/locale/bn';
import ca from '../../assets/locales/ca.json'; import 'dayjs/locale/ca';
import cs from '../../assets/locales/cs.json'; import 'dayjs/locale/cs';
import da from '../../assets/locales/da.json'; import 'dayjs/locale/da';
import de from '../../assets/locales/de.json'; import 'dayjs/locale/de';
import el from '../../assets/locales/el.json'; import 'dayjs/locale/el';
import en from '../../assets/locales/en.json'; import 'dayjs/locale/en';
import es from '../../assets/locales/es.json'; import 'dayjs/locale/es';
import fa from '../../assets/locales/fa.json'; import 'dayjs/locale/fa';
import fi from '../../assets/locales/fi.json'; import 'dayjs/locale/fi';
import fr from '../../assets/locales/fr.json'; import 'dayjs/locale/fr';
import gl from '../../assets/locales/gl.json'; import 'dayjs/locale/gl';
import he from '../../assets/locales/he.json'; import 'dayjs/locale/he';
import hi from '../../assets/locales/hi.json'; import 'dayjs/locale/hi';
import hr from '../../assets/locales/hr.json'; import 'dayjs/locale/hr';
import hu from '../../assets/locales/hu.json'; import 'dayjs/locale/hu';
import id from '../../assets/locales/id.json'; import 'dayjs/locale/id';
import it from '../../assets/locales/it.json'; import 'dayjs/locale/it';
import ja from '../../assets/locales/ja.json'; import 'dayjs/locale/ja';
import ka from '../../assets/locales/ka.json'; import 'dayjs/locale/ka';
import kk from '../../assets/locales/kk.json'; import 'dayjs/locale/kk';
import km from '../../assets/locales/km.json'; import 'dayjs/locale/km';
import ko from '../../assets/locales/ko.json'; import 'dayjs/locale/ko';
import lo from '../../assets/locales/lo.json'; import 'dayjs/locale/lo';
import lt from '../../assets/locales/lt.json'; import 'dayjs/locale/lt';
import lv from '../../assets/locales/lv.json'; import 'dayjs/locale/lv';
import mk from '../../assets/locales/mk.json'; import 'dayjs/locale/mk';
import ml from '../../assets/locales/ml.json'; import 'dayjs/locale/ml';
import mn from '../../assets/locales/mn.json'; import 'dayjs/locale/mn';
import ms from '../../assets/locales/ms.json'; import 'dayjs/locale/ms';
import nb from '../../assets/locales/nb.json'; import 'dayjs/locale/nb';
import ne from '../../assets/locales/ne.json'; import 'dayjs/locale/ne';
import nl from '../../assets/locales/nl.json'; import 'dayjs/locale/nl';
import nn from '../../assets/locales/nn.json'; import 'dayjs/locale/nn';
import pl from '../../assets/locales/pl.json'; import 'dayjs/locale/pl';
import pt from '../../assets/locales/pt.json'; import 'dayjs/locale/pt';
import pt_BR from '../../assets/locales/pt_BR.json'; import 'dayjs/locale/pt-br';
import ro from '../../assets/locales/ro.json'; import 'dayjs/locale/ro';
import ru from '../../assets/locales/ru.json'; import 'dayjs/locale/ru';
import si from '../../assets/locales/si.json'; import 'dayjs/locale/si';
import sk from '../../assets/locales/sk.json'; import 'dayjs/locale/sk';
import sl from '../../assets/locales/sl.json'; import 'dayjs/locale/sl';
import sq from '../../assets/locales/sq.json'; import 'dayjs/locale/sq';
import sr from '../../assets/locales/sr.json'; import 'dayjs/locale/sr';
import sv from '../../assets/locales/sv.json'; import 'dayjs/locale/sv';
import ta from '../../assets/locales/ta.json'; import 'dayjs/locale/ta';
import th from '../../assets/locales/th.json'; import 'dayjs/locale/th';
import tr from '../../assets/locales/tr.json'; import 'dayjs/locale/tr';
import uk from '../../assets/locales/uk.json'; import 'dayjs/locale/uk';
import uz from '../../assets/locales/uz.json'; import 'dayjs/locale/uz';
import vi from '../../assets/locales/vi.json'; import 'dayjs/locale/vi';
import zh from '../../assets/locales/zh.json'; import 'dayjs/locale/zh';
import zh_TW from '../../assets/locales/zh_TW.json'; import 'dayjs/locale/zh-tw';

const languages = {
  af: { data: af, country: 'ZA', name: 'Afrikaans' },
  ar: { data: ar, country: 'AE', name: 'العربية' },
  az: { data: az, country: 'AZ', name: 'Azərbaycanca' },
  bg: { data: bg, country: 'BG', name: 'Български' },
  bn: { data: bn, country: 'IN', name: 'বাংলা' },
  ca: { data: ca, country: 'ES', name: 'Català' },
  cs: { data: cs, country: 'CZ', name: 'Čeština' },
  de: { data: de, country: 'DE', name: 'Deutsch' },
  da: { data: da, country: 'DK', name: 'Dansk' },
  el: { data: el, country: 'GR', name: 'Ελληνικά' },
  en: { data: en, country: 'US', name: 'English' },
  es: { data: es, country: 'ES', name: 'Español' },
  fa: { data: fa, country: 'IR', name: 'فارسی' },
  fi: { data: fi, country: 'FI', name: 'Suomi' },
  fr: { data: fr, country: 'FR', name: 'Français' },
  gl: { data: gl, country: 'ES', name: 'Galego' },
  he: { data: he, country: 'IL', name: 'עברית' },
  hi: { data: hi, country: 'IN', name: 'हिन्दी' },
  hr: { data: hr, country: 'HR', name: 'Hrvatski' },
  hu: { data: hu, country: 'HU', name: 'Magyar' },
  id: { data: id, country: 'ID', name: 'Bahasa Indonesia' },
  it: { data: it, country: 'IT', name: 'Italiano' },
  ja: { data: ja, country: 'JP', name: '日本語' },
  ka: { data: ka, country: 'GE', name: 'ქართული' },
  kk: { data: kk, country: 'KZ', name: 'Қазақша' },
  ko: { data: ko, country: 'KR', name: '한국어' },
  km: { data: km, country: 'KH', name: 'ភាសាខ្មែរ' },
  lo: { data: lo, country: 'LA', name: 'ລາວ' },
  lt: { data: lt, country: 'LT', name: 'Lietuvių' },
  lv: { data: lv, country: 'LV', name: 'Latviešu' },
  mk: { data: mk, country: 'MK', name: 'Mакедонски' },
  ml: { data: ml, country: 'IN', name: 'മലയാളം' },
  mn: { data: mn, country: 'MN', name: 'Монгол хэл' },
  ms: { data: ms, country: 'MY', name: 'بهاس ملايو' },
  nb: { data: nb, country: 'NO', name: 'Norsk bokmål' },
  ne: { data: ne, country: 'NP', name: 'नेपाली' },
  nl: { data: nl, country: 'NL', name: 'Nederlands' },
  nn: { data: nn, country: 'NO', name: 'Norsk nynorsk' },
  pl: { data: pl, country: 'PL', name: 'Polski' },
  pt: { data: pt, country: 'PT', name: 'Português' },
  pt_BR: { data: pt_BR, country: 'BR', name: 'Português (Brasil)' },
  ro: { data: ro, country: 'RO', name: 'Română' },
  ru: { data: ru, country: 'RU', name: 'Русский' },
  si: { data: si, country: 'LK', name: 'සිංහල' },
  sk: { data: sk, country: 'SK', name: 'Slovenčina' },
  sl: { data: sl, country: 'SI', name: 'Slovenščina' },
  sq: { data: sq, country: 'AL', name: 'Shqipëria' },
  sr: { data: sr, country: 'RS', name: 'Srpski' },
  sv: { data: sv, country: 'SE', name: 'Svenska' },
  ta: { data: ta, country: 'IN', name: 'தமிழ்' },
  th: { data: th, country: 'TH', name: 'ไทย' },
  tr: { data: tr, country: 'TR', name: 'Türkçe' },
  uk: { data: uk, country: 'UA', name: 'Українська' },
  uz: { data: uz, country: 'UZ', name: 'Oʻzbekcha' },
  vi: { data: vi, country: 'VN', name: 'Tiếng Việt' },
  zh: { data: zh, country: 'CN', name: '中文' },
  zh_TW: { data: zh_TW, country: 'TW', name: '中文 (Taiwan)' },
};

const getDefaultLanguage = () => {
  const browserLanguages = window.navigator.languages ? window.navigator.languages.slice() : [];
  const browserLanguage = window.navigator.userLanguage || window.navigator.language;
  browserLanguages.push(browserLanguage);
  browserLanguages.push(browserLanguage.substring(0, 2));

  for (let i = 0; i < browserLanguages.length; i += 1) {
    let language = browserLanguages[i].replace('-', '_');
    if (language in languages) {
      return language;
    }
    if (language.length > 2) {
      language = language.substring(0, 2);
      if (language in languages) {
        return language;
      }
    }
  }
  return 'en';
};

const LocalizationContext = createContext({
  languages,
  language: 'en',
  setLocalLanguage: () => {},
});

export const LocalizationProvider = ({ children }) => {
  const remoteLanguage = useSelector((state) => {
    const serverLanguage = state.session.server?.attributes?.language;
    const userLanguage = state.session.user?.attributes?.language;
    const targetLanguage = userLanguage || serverLanguage;
    return targetLanguage && targetLanguage in languages ? targetLanguage : null;
  });

  const [localLanguage, setLocalLanguage] = usePersistedState('language', getDefaultLanguage());

  const language = remoteLanguage || localLanguage;

  const direction = /^(ar|he|fa)$/.test(language) ? 'rtl' : 'ltr';

  const value = useMemo(
    () => ({ languages, language, setLocalLanguage, direction }),
    [languages, language, setLocalLanguage, direction],
  );

  useEffect(() => {
    let selected;
    if (language.length > 2) {
      selected = `${language.slice(0, 2)}-${language.slice(-2).toLowerCase()}`;
    } else {
      selected = language;
    }
    dayjs.locale(selected);
    document.dir = direction;
  }, [language, direction]);

  return <LocalizationContext.Provider value={value}>{children}</LocalizationContext.Provider>;
};

export const useLocalization = () => useContext(LocalizationContext);

export const useTranslation = () => {
  const context = useContext(LocalizationContext);
  const { data } = context.languages[context.language];
  return useMemo(() => (key) => data[key], [data]);
};

export const useTranslationKeys = (predicate) => {
  const context = useContext(LocalizationContext);
  const { data } = context.languages[context.language];
  return Object.keys(data).filter(predicate);
};
