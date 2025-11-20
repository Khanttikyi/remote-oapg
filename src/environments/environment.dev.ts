const API_PATH_Dev =  'https://47erux0g3e.execute-api.us-east-1.amazonaws.com/dev-v2/';
// const API_PATH_Dev =  'https://483v8zss64.execute-api.us-east-1.amazonaws.com/dev/';
const API_PATH_Local = 'http://localhost:3000/uat/'; // "http://192.168.0.80:3006/";
const MEDIA_BUCKET = 'https://oapg-dev-media.s3-accelerate.amazonaws.com/images/';
const MEDIA_BUCKET_DOCUMENT = 'https://oapg-dev-media.s3-accelerate.amazonaws.com/documents/';
const MEDIA_BUCKET_DOCUSIGN = 'https://oapg-dev-media.s3-accelerate.amazonaws.com/';
const DOCUSIGN_CONTRACT_SALES= "docusign/contract_sales/";
const DOCUSIGN_FORM6_CONTRACT_SALES= "docusign/form6_contract_sales/";
const DOCUSIGN_FORM6_CONTRACT_AGENT= "docusign/form6_contract_agent/";
const USER_IMAGE_PATH = 'user/';
const AGENT_QR_PATH = 'agent/qr-code/';
const PROJECT_LOGO_PATH = 'project/logo/';
const PROJECT_BANNER_PATH = 'project/banner/';
const PROPERTY_GALLERY_PATH = 'property/';
const PROPERTY_DOCUMENT_PATH = 'property/';
const PROPERTY_REGULAR_UPDATE_PATH = 'property_regular_update_media/';
const COMPANY_LOGO_PATH = 'entity/logo/';
const BUYER_EOI = "docusign/buyer_eoi/";
const FINANCE_DOCUMENT = "finance/";
const BUYER_SELLER_CONTRACT_RESIDENTIAL = "buyer_seller_residential_contract/";
const BUYER_SELLER_CONTRACT_COMMERCIAL = "buyer_seller_commercial_contract/";
const DEPOSIT_RECEIPT = "deposite_final_receipt/";
const FRONT_SITE_URL = 'http://oapg-frontend-dev.s3-website-us-east-1.amazonaws.com/';
const VALUATION = 'valuation/';
const APPRAISAL = 'appraisal/';
const BUYER_IDENTITY_DOC = "identity_doc/";
const PROPERTY_TITLE_SEARCH = "title_search/";
const SERVER_PUBLIC_KEY_WEBPUSH = 'BEa4NSB1Fl3nPUkQe7m5vwAKi8wNVsj9M7b4uZAwhjSxzfP5kBTdG71pB4ECxc3AZkTe53V1lJxZXQeLXUfHRig';
export const environment = {
  production: false,
  env: 'dev',
  SecretKey: 'Secret123456789!@#$%^&*%',
  EncryptionKEY:'oapg_secret@9384983#NbdT3',
  API_BASE_URL: API_PATH_Dev,
  MEDIA_BUCKET: MEDIA_BUCKET,
  MEDIA_BUCKET_DOCUMENT: MEDIA_BUCKET_DOCUMENT,
  MEDIA_BUCKET_DOCUSIGN: MEDIA_BUCKET_DOCUSIGN,
  USER_IMAGE_PATH: USER_IMAGE_PATH,
  AGENT_QR_PATH: AGENT_QR_PATH,
  PROJECT_LOGO_PATH: PROJECT_LOGO_PATH,
  COMPANY_LOGO_PATH: COMPANY_LOGO_PATH,
  DOCUSIGN_CONTRACT_SALES: DOCUSIGN_CONTRACT_SALES,
  DOCUSIGN_FORM6_CONTRACT_SALES: DOCUSIGN_FORM6_CONTRACT_SALES,
  DOCUSIGN_FORM6_CONTRACT_AGENT: DOCUSIGN_FORM6_CONTRACT_AGENT,
  PROJECT_BANNER_PATH: PROJECT_BANNER_PATH,
  PROPERTY_GALLERY_PATH: PROPERTY_GALLERY_PATH,
  PROPERTY_DOCUMENT_PATH: PROPERTY_DOCUMENT_PATH,
  PROPERTY_REGULAR_UPDATE_PATH: PROPERTY_REGULAR_UPDATE_PATH,
  BUYER_EOI: BUYER_EOI,
  FINANCE_DOCUMENT: FINANCE_DOCUMENT,
  BUYER_SELLER_CONTRACT_RESIDENTIAL: BUYER_SELLER_CONTRACT_RESIDENTIAL,
  BUYER_SELLER_CONTRACT_COMMERCIAL: BUYER_SELLER_CONTRACT_COMMERCIAL,
  DEPOSIT_RECEIPT: DEPOSIT_RECEIPT,
  FRONT_SITE_URL: FRONT_SITE_URL,
  VALUATION: VALUATION,
  APPRAISAL: APPRAISAL,
  BUYER_IDENTITY_DOC: BUYER_IDENTITY_DOC,
  PROPERTY_TITLE_SEARCH: PROPERTY_TITLE_SEARCH,
  STRIP_PUBLIC_KEY: '',
  jwtKey: 'tkn',
  imageFileUploadSize: 2 * 1024 * 1024, // 2MB
  imageFileAllowedFormats: ['image/jpeg', 'image/jpg', 'image/png', 'image/gif'],
  videoFileAllowedFormats: ['video/mp4'],
  contentVideoFileUploadSize: 50 * 1024 * 1024, // 50MB
  contentFileUploadSize: 15 * 1024 * 1024, // 15MB
  contentFileAllowedFormats: ['image/jpeg', 'image/jpg', 'image/png', 'application/pdf'],
  SERVER_PUBLIC_KEY_WEBPUSH:SERVER_PUBLIC_KEY_WEBPUSH
};