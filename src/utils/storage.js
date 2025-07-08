export const getStorageData = (key) => {
  return new Promise((resolve) => {
    chrome.storage.sync.get([key], (result) => {
      resolve(result[key]);
    });
  });
};

export const setStorageData = (key, value) => {
  return new Promise((resolve) => {
    chrome.storage.sync.set({ [key]: value }, () => {
      resolve();
    });
  });
};

export const removeStorageData = (key) => {
  return new Promise((resolve) => {
    chrome.storage.sync.remove([key], () => {
      resolve();
    });
  });
};