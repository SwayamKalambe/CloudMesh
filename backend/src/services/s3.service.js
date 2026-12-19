import {
    GetBucketLocationCommand,
    ListBucketsCommand,
    S3Client
} from "@aws-sdk/client-s3";
import { getAwsClientConfig } from "../config/awsClientConfig.js";

const getS3Buckets = async (clientConfig = getAwsClientConfig()) => {
    const s3Client = new S3Client(clientConfig);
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

const getS3BucketRegion = async (bucketName, clientConfig = getAwsClientConfig()) => {
    const s3Client = new S3Client(clientConfig);
    const response = await s3Client.send(
        new GetBucketLocationCommand({ Bucket: bucketName })
    );

    return response.LocationConstraint || "us-east-1";
};

export { getS3Buckets, getS3BucketRegion };
