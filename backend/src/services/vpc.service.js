import {
    DescribeSecurityGroupsCommand,
    DescribeSubnetsCommand,
    DescribeVpcsCommand,
    EC2Client
} from "@aws-sdk/client-ec2";

const ec2Client = new EC2Client({
    region: process.env.AWS_REGION || "ap-south-1",
    credentials: {
        accessKeyId: process.env.AWS_ACCESS_KEY_ID,
        secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY
    }
});

const getAllPages = async (Command, resultKey) => {
    const resources = [];
    let nextToken;

    do {
        const response = await ec2Client.send(
            new Command({ NextToken: nextToken })
        );

        resources.push(...(response[resultKey] || []));
        nextToken = response.NextToken;
    } while (nextToken);

    return resources;
};

const getVPCResources = async () => {
    const [vpcs, subnets, securityGroups] = await Promise.all([
        getAllPages(DescribeVpcsCommand, "Vpcs"),
        getAllPages(DescribeSubnetsCommand, "Subnets"),
        getAllPages(DescribeSecurityGroupsCommand, "SecurityGroups")
    ]);

    return {
        vpcs: vpcs.map((vpc) => ({
            vpcId: vpc.VpcId,
            cidrBlock: vpc.CidrBlock,
            state: vpc.State,
            isDefault: vpc.IsDefault,
            name: vpc.Tags?.find((tag) => tag.Key === "Name")?.Value || null
        })),
        subnets: subnets.map((subnet) => ({
            subnetId: subnet.SubnetId,
            vpcId: subnet.VpcId,
            cidrBlock: subnet.CidrBlock,
            availabilityZone: subnet.AvailabilityZone,
            state: subnet.State,
            availableIpAddressCount: subnet.AvailableIpAddressCount,
            mapPublicIpOnLaunch: subnet.MapPublicIpOnLaunch
        })),
        securityGroups: securityGroups.map((group) => ({
            groupId: group.GroupId,
            groupName: group.GroupName,
            vpcId: group.VpcId,
            description: group.Description,
            ingressRules: group.IpPermissions || [],
            egressRules: group.IpPermissionsEgress || []
        }))
    };
};

export { getVPCResources };
