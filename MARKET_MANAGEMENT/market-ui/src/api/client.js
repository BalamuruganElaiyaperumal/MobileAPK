import axios from "axios";

const apiClient = axios.create({
    baseURL: "http://192.168.3.157:8081",
    headers: {
        "Content-Type": "application/json",
    },
});

apiClient.interceptors.request.use((config) => {

    const token = localStorage.getItem("token");

    console.log("Token =", token);
    console.log("Request URL =", config.url);

    if (token && token.trim() !== "") {
        config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
});

export default apiClient;