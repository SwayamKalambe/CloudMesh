import {
    AssumeRoleCommand,
    GetCallerIdentityCommand,
    STSClient
} from "@aws-sdk/client-sts";
import { getAwsClientConfig } from "../config/awsClientConfig.js";

const assumeAwsRole = async ({ roleArn, externalId, region }) => {
    const stsClient = new STSClient(getAwsClientConfig(region));
    const response = await stsClient.send(new AssumeRoleCommand({
        RoleArn: roleArn,
        RoleSessionName: "CloudMeshReadOnly",
        ExternalId: externalId,
        DurationSeconds: 3600
    }));

    if (!response.Credentials) {
        throw new Error("AWS did not return temporary credentials for this role");
    }

    return {
        credentials: {
            accessKeyId: response.Credentials.AccessKeyId,
            secretAccessKey: response.Credentials.SecretAccessKey,
            sessionToken: response.Credentials.SessionToken,
            expiration: response.Credentials.Expiration
        },
        expiration: response.Credentials.Expiration
    };
};

const verifyAwsRole = async ({ roleArn, externalId, region }) => {
    const assumedRole = await assumeAwsRole({ roleArn, externalId, region });
    const stsClient = new STSClient(getAwsClientConfig(region, assumedRole.credentials));
    const identity = await stsClient.send(new GetCallerIdentityCommand({}));

    return {
        accountId: identity.Account,
        arn: identity.Arn,
        userId: identity.UserId,
        credentials: assumedRole.credentials,
        expiration: assumedRole.expiration
    };
};

export { assumeAwsRole, verifyAwsRole };
