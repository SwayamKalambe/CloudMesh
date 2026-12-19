const getAwsClientConfig = (region = process.env.AWS_REGION || "ap-south-1", credentials) => {
    const config = { region };

    if (credentials) {
        config.credentials = credentials;
    } else if (process.env.AWS_ACCESS_KEY_ID && process.env.AWS_SECRET_ACCESS_KEY) {
        config.credentials = {
            accessKeyId: process.env.AWS_ACCESS_KEY_ID,
            secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY
        };
    }

    return config;
};

export { getAwsClientConfig };
