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
const reelUrl = rootUrl + "/reel";
const userUrl = rootUrl + "/user";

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

async function getUserReels() {
  return await axios.get(`${reelUrl}/user/list`);
}

async function sendOtp(phone: string) {
  return await axios.post(`${userUrl}/send-otp`, { phone });
}

async function verifyOtp(phone: string, otp: string) {
  return await axios.post(`${userUrl}/verify-otp`, { phone, otp });
}

async function getMyProfile() {
  const token =
    typeof window !== "undefined" ? localStorage.getItem("token") : null;
  return await axios.get(`${userUrl}/profile`, {
    headers: token ? { Authorization: `Bearer ${token}` } : {},
  });
}

async function updateMyProfile(data: FormData) {
  const token =
    typeof window !== "undefined" ? localStorage.getItem("token") : null;
  return await axios.put(`${userUrl}/profile`, data, {
    headers: token ? { Authorization: `Bearer ${token}` } : {},
  });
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
  getUserReels,
  sendOtp,
  verifyOtp,
  getMyProfile,
  updateMyProfile,
};
