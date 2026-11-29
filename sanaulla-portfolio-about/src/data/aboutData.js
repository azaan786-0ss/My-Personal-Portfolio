import aboutJson from "./aboutData.json";

export const ABOUT_DATA = aboutJson;

export const ABOUT_CONTENT = {
  ...aboutJson.personal,
  socials: aboutJson.socials,
};

export default aboutJson;
