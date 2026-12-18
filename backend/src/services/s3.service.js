import {
    GetBucketLocationCommand,
    ListBucketsCommand,
    S3Client
} from "@aws-sdk/client-s3";

const s3Client = new S3Client({
    region: process.env.AWS_REGION || "ap-south-1",
    credentials: {
        accessKeyId: process.env.AWS_ACCESS_KEY_ID,
        secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY
    }
});

const getS3Buckets = async () => {
    const response = await s3Client.send(
        new ListBucketsCommand({})
    );

    const buckets = response.Buckets || [];
    const results = [];
    const batchSize = 10;

    for (let index = 0; index < buckets.length; index += batchSize) {
        const batch = buckets.slice(index, index + batchSize);

        const bucketDetails = await Promise.all(
            batch.map(async (bucket) => {
                const locationResponse = await s3Client.send(
                    new GetBucketLocationCommand({
                        Bucket: bucket.Name
                    })
                );

                return {
                    bucketName: bucket.Name,
                    creationDate: bucket.CreationDate,
                    region: locationResponse.LocationConstraint || "us-east-1"
                };
            })
        );

        results.push(...bucketDetails);
    }

    return results;
};

export { getS3Buckets };
