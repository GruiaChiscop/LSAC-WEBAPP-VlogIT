import { getCountries, getCountryCallingCode } from "libphonenumber-js";

const regionNames = new Intl.DisplayNames(["ro"], { type: "region" });
export const countries = getCountries()
    .map(code => ({ code, name: regionNames.of(code), prefix: getCountryCallingCode(code) }))
    .sort((a, b) => a.name.localeCompare(b.name, "ro"));
