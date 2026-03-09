import { DEFAULT_LOCALE } from "./constants";
import en from "./messages/en";
import id from "./messages/id";

export const messages = {
  en,
  id,
};

const getNestedValue = (object, keyPath) =>
  keyPath.split(".").reduce((acc, key) => acc?.[key], object);

const interpolate = (template, vars = {}) => {
  if (!template || typeof template !== "string") {
    return template;
  }

  return template.replace(/\{(\w+)\}/g, (match, key) => {
    if (Object.prototype.hasOwnProperty.call(vars, key)) {
      return String(vars[key]);
    }

    return match;
  });
};

export const t = (locale = DEFAULT_LOCALE, key, vars) => {
  const selectedMessages = messages[locale] || messages[DEFAULT_LOCALE];
  const value = getNestedValue(selectedMessages, key) || key;
  return interpolate(value, vars);
};
