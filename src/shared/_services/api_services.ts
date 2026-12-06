import axios from "axios";

export const rootUrl = "http://localhost:4000/api/v1";

const settingsUrl = rootUrl + "/settings";
const blogUrl = rootUrl + "/blog";
const faqUrl = rootUrl + "/faq";
const bannerUrl = rootUrl + "/heroBanner";
const categoryUrl = rootUrl + "/category";
const newsletterUrl = rootUrl + "/newsletter";
const contactUsUrl = rootUrl + "/contactUs";
const homePageBuilderUrl = rootUrl + "/homePageBuilder";
const testimonialUrl = rootUrl + "/testimonial";
const productUrl = rootUrl + "/product";
const colorUrl = rootUrl + "/color";
const sizeUrl = rootUrl + "/size";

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

async function createNewsletter(email: string) {
  return await axios.post(`${newsletterUrl}/create`, { email });
}

async function createContactUs(data: {
  name: string;
  email: string;
  phone?: string;
  orderId?: string;
  subject: string;
  message: string;
}) {
  return await axios.post(`${contactUsUrl}/create`, data);
}

async function getUserHomePageBuilder() {
  return await axios.get(`${homePageBuilderUrl}/user`);
}

async function getUserTestimonials() {
  return await axios.get(`${testimonialUrl}/user/list`);
}

async function getProductBySlug(slug: string) {
  return await axios.get(`${productUrl}/user/slug/${slug}`);
}

async function getUserProducts(params?: {
  category?: string;
  subCategory?: string;
  size?: string;
  color?: string;
  sort?: string;
  keyword?: string;
  limit?: number;
  offset?: number;
}) {
  return await axios.get(`${productUrl}/user/list`, { params });
}

async function getUserColors() {
  return await axios.get(`${colorUrl}/list`);
}

async function getUserSizes() {
  return await axios.get(`${sizeUrl}/list`);
}

export const service = {
  getAllSettings,
  getAllBlogs,
  getBlogById,
  getAllFaqs,
  getUserBanners,
  getUserCategories,
  createNewsletter,
  createContactUs,
  getUserHomePageBuilder,
  getUserTestimonials,
  getProductBySlug,
  getUserProducts,
  getUserColors,
  getUserSizes,
};
