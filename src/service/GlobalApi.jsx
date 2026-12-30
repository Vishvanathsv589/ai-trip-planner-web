import axios from "axios";

const BASE_URL = "https://places.googleapis.com/v1/places:searchText";

const config = {
  headers: {
    "Content-Type": "application/json",
    "X-Goog-Api-Key": import.meta.env.VITE_GOOGLE_PLACE_API_KEY,
    "X-Goog-FieldMask": "places.photos,places.displayName,places.id"
  }
};

export const GetPlaceDetails = (data) => {
  const apiKey = import.meta.env.VITE_GOOGLE_PLACE_API_KEY;
  if (!apiKey) {
    return Promise.reject(new Error("Google Places API key is missing (VITE_GOOGLE_PLACE_API_KEY)."));
  }
  return axios.post(BASE_URL, data, config);
};

export const PHOTO_REF_URL =
  "https://places.googleapis.com/v1/{NAME}/media?maxHeightPx=1000&maxWidthPx=1000&key=" +
  import.meta.env.VITE_GOOGLE_PLACE_API_KEY;
