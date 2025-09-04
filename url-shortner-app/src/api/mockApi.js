
const urlStore = {};

const generateShortcode = (length = 6) => {
  const chars = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  let result = '';
  for (let i = 0; i < length; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return result;
};

export const api = {

  createShortUrl: async ({ longUrl, customShortcode, validityMinutes }) => {
  
    await new Promise(res => setTimeout(res, 500));

    let shortcode = customShortcode;

    if (shortcode) {
      if (urlStore[shortcode]) {
        throw new Error(`Shortcode "${shortcode}" is already taken.`);
      }
    } else {
  
      do {
        shortcode = generateShortcode();
      } while (urlStore[shortcode]);
    }

    const creationDate = new Date();
    const expiryMinutes = validityMinutes || 30; // Default to 30 minutes
    const expiryDate = new Date(creationDate.getTime() + expiryMinutes * 60000);

    const newEntry = {
      longUrl,
      shortcode,
      creationDate: creationDate.toISOString(),
      expiryDate: expiryDate.toISOString(),
      clicks: 0,
      clickDetails: [],
    };

    urlStore[shortcode] = newEntry;
    return newEntry;
  },


  getAllUrls: async () => {
    await new Promise(res => setTimeout(res, 300));
    return Object.values(urlStore);
  },

  getUrlByShortcode: async (shortcode) => {
    await new Promise(res => setTimeout(res, 100));
    const entry = urlStore[shortcode];

    if (entry) {
    
      if (new Date(entry.expiryDate) < new Date()) {
      
        return null;
      }
      return entry;
    }
    return null;
  },

  recordClick: async (shortcode) => {
    const entry = urlStore[shortcode];
    if (entry) {
      entry.clicks += 1;
      entry.clickDetails.push({
        timestamp: new Date().toISOString(),
        source: document.referrer || 'Direct', 
      
        location: 'Coarse Location (e.g., Country)',
      });
      return true;
    }
    return false;
  },
};