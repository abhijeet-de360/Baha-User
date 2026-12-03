import axios from "axios";

export const rootUrl = "http://localhost:4000/api/v1";

const settingsUrl = rootUrl + "/settings";
const blogUrl = rootUrl + "/blog";
const faqUrl = rootUrl + "/faq";
const bannerUrl = rootUrl + "/heroBanner";
const categoryUrl = rootUrl + "/category";

async function getAllSettings() {
  return await axios.get(settingsUrl + "/user");
}

async function getAllBlogs() {
  return await axios.get(`${blogUrl}/user/list`);
}

async function getBlogById(id: string) {
  return await axios.get(`${blogUrl}/${id}`);
}

async function getAllFaqs() {
  return await axios.get(`${faqUrl}/list?limit=100&offset=0`);
}

async function getUserBanners() {
  return await axios.get(`${bannerUrl}/user/list`);
}

async function getUserCategories() {
  return await axios.get(`${categoryUrl}/user/list`);
}

export const service = {
  getAllSettings,
  getAllBlogs,
  getBlogById,
  getAllFaqs,
  getUserBanners,
  getUserCategories,
};
