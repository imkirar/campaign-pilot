import { json } from "@remix-run/node";
import { useLoaderData, Link } from "@remix-run/react";
import {
  Page,
  Layout,
  Text,
  Card,
  Button,
  BlockStack,
  InlineStack,
  Badge,
  Grid,
  ProgressBar,
  Divider,
  CalloutCard,
  EmptyState,
} from "@shopify/polaris";
import { authenticate, MONTHLY_PLAN, ANNUAL_PLAN } from "../shopify.server";
import db from "../db.server";

export const loader = async ({ request }) => {
  const { session, billing } = await authenticate.admin(request);
  
  await db.$connect();
  console.log("✅ Database connection successful!");
  
  // Get discount data
  const discounts = await db.tierDiscount.findMany({
    where: { shop: session.shop },
    orderBy: { createdAt: 'desc' },
  });

  // Get subscription info
  let plan = { name: "Free" };
  try {
    const billingCheck = await billing.require({
      plans: [MONTHLY_PLAN, ANNUAL_PLAN],
      isTest: true,
      onFailure: () => {
        throw new Error('No active plan');
      },
    });
    plan = billingCheck.appSubscriptions[0];
  } catch (error) {
    // User is on free plan
  }

  // Calculate metrics
  const now = new Date();
  const activeDiscounts = discounts.filter(discount => {
    const startDate = discount.startsAt ? new Date(discount.startsAt) : null;
    const endDate = discount.endsAt ? new Date(discount.endsAt) : null;
    
    if (endDate && now > endDate) return false;
    if (startDate && now < startDate) return false;
    return true;
  });

  const scheduledDiscounts = discounts.filter(discount => {
    const startDate = discount.startsAt ? new Date(discount.startsAt) : null;
    return startDate && now < startDate;
  });

  const expiredDiscounts = discounts.filter(discount => {
    const endDate = discount.endsAt ? new Date(discount.endsAt) : null;
    return endDate && now > endDate;
  });

  const recentDiscounts = discounts.slice(0, 5);

  return json({
    discounts: recentDiscounts,
    metrics: {
      total: discounts.length,
      active: activeDiscounts.length,
      scheduled: scheduledDiscounts.length,
      expired: expiredDiscounts.length,
    },
    plan,
    shop: session.shop,
  });
};

export default function Dashboard() {
  const { discounts, metrics, plan, shop } = useLoaderData();

  const getDiscountStatus = (discount) => {
    const now = new Date();
    const startDate = discount.startsAt ? new Date(discount.startsAt) : null;
    const endDate = discount.endsAt ? new Date(discount.endsAt) : null;

    if (endDate && now > endDate) {
      return { text: "Expired", tone: "critical" };
    }
    if (startDate && now >= startDate) {
      return { text: "Active", tone: "success" };
    }
    if (startDate && now < startDate) {
      return { text: "Scheduled", tone: "info" };
    }
    return { text: "Active", tone: "success" };
  };

  const isPro = plan.name === "Monthly subscription";
  const planUsage = isPro ? 100 : Math.min((metrics.total / 5) * 100, 100); // Free plan limited to 5 discounts

  return (
    <Page title="Dashboard" subtitle={`Welcome back to Campaign Pilot • ${shop}`}>
      <BlockStack gap="500">
        {/* Plan Status Card */}
        <CalloutCard
          title={isPro ? "Pro Plan Active" : "Free Plan"}
          illustration="https://cdn.shopify.com/s/files/1/0583/6465/7734/files/rocket.png?v=1705280535"
          primaryAction={{
            content: isPro ? 'Manage Plan' : 'Upgrade to Pro',
            url: '/app/pricing',
          }}
        >
          <p>
            {isPro 
              ? `You're on the Pro plan with unlimited tier discounts and advanced features.`
              : `You're on the Free plan. Upgrade to Pro for unlimited discounts and advanced analytics.`
            }
          </p>
          {!isPro && (
            <div style={{ marginTop: '16px' }}>
              <Text variant="bodySm" tone="subdued">
                Plan Usage: {metrics.total}/5 discounts
              </Text>
              <ProgressBar progress={planUsage} size="small" />
            </div>
          )}
        </CalloutCard>

        {/* Metrics Grid */}
        <Grid>
          <Grid.Cell columnSpan={{xs: 6, sm: 3, md: 3, lg: 3, xl: 3}}>
            <Card>
              <BlockStack gap="200">
                <Text variant="headingXl" as="h2">{metrics.total}</Text>
                <Text variant="bodyMd" tone="subdued">Total Discounts</Text>
              </BlockStack>
            </Card>
          </Grid.Cell>
          <Grid.Cell columnSpan={{xs: 6, sm: 3, md: 3, lg: 3, xl: 3}}>
            <Card>
              <BlockStack gap="200">
                <Text variant="headingXl" as="h2" tone="success">{metrics.active}</Text>
                <Text variant="bodyMd" tone="subdued">Active Discounts</Text>
              </BlockStack>
            </Card>
          </Grid.Cell>
          <Grid.Cell columnSpan={{xs: 6, sm: 3, md: 3, lg: 3, xl: 3}}>
            <Card>
              <BlockStack gap="200">
                <Text variant="headingXl" as="h2" tone="warning">{metrics.scheduled}</Text>
                <Text variant="bodyMd" tone="subdued">Scheduled</Text>
              </BlockStack>
            </Card>
          </Grid.Cell>
          <Grid.Cell columnSpan={{xs: 6, sm: 3, md: 3, lg: 3, xl: 3}}>
            <Card>
              <BlockStack gap="200">
                <Text variant="headingXl" as="h2" tone="critical">{metrics.expired}</Text>
                <Text variant="bodyMd" tone="subdued">Expired</Text>
              </BlockStack>
            </Card>
          </Grid.Cell>
        </Grid>

        <Layout>
          <Layout.Section>
            {/* Recent Discounts */}
            <Card>
              <BlockStack gap="400">
                <InlineStack align="space-between">
                  <Text variant="headingMd" as="h2">Recent Tier Discounts</Text>
                  <Button variant="primary" url="/app/tier-discount">
                    Create Discount
                  </Button>
                </InlineStack>
                
                {discounts.length === 0 ? (
                  <EmptyState
                    heading="No discounts created yet"
                    action={{
                      content: 'Create your first discount',
                      url: '/app/tier-discount',
                    }}
                    image="https://cdn.shopify.com/s/files/1/0583/6465/7734/files/empty-discount.png?v=1705280535"
                  >
                    <p>Create tier discounts to boost sales with quantity-based pricing.</p>
                  </EmptyState>
                ) : (
                  <BlockStack gap="300">
                    {discounts.map((discount) => {
                      const status = getDiscountStatus(discount);
                      return (
                        <div key={discount.id} style={{ 
                          padding: '16px', 
                          border: '1px solid #E1E3E5', 
                          borderRadius: '8px' 
                        }}>
                          <InlineStack align="space-between" blockAlign="center">
                            <BlockStack gap="100">
                              <InlineStack gap="200" blockAlign="center">
                                <Text variant="headingSm" as="h3">{discount.title}</Text>
                                <Badge tone={status.tone}>{status.text}</Badge>
                              </InlineStack>
                              <Text variant="bodySm" tone="subdued">
                                {discount.tiers?.length || 0} tier{(discount.tiers?.length || 0) !== 1 ? 's' : ''} • 
                                Created {new Date(discount.createdAt).toLocaleDateString()}
                              </Text>
                            </BlockStack>
                            <Button variant="tertiary" size="slim" url="/app/tier-discount">
                              Manage
                            </Button>
                          </InlineStack>
                        </div>
                      );
                    })}
                    
                    {discounts.length >= 5 && (
                      <>
                        <Divider />
                        <InlineStack align="center">
                          <Button variant="plain" url="/app/tier-discount">
                            View all discounts
                          </Button>
                        </InlineStack>
                      </>
                    )}
                  </BlockStack>
                )}
              </BlockStack>
            </Card>
          </Layout.Section>

          <Layout.Section variant="oneThird">
            <BlockStack gap="500">
              {/* Quick Actions */}
              <Card>
                <BlockStack gap="400">
                  <Text variant="headingMd" as="h2">Quick Actions</Text>
                  <BlockStack gap="300">
                    <Button url="/app/tier-discount" variant="primary" fullWidth>
                      Create Tier Discount
                    </Button>
                    <Button url="/app/pricing" variant="secondary" fullWidth>
                      {isPro ? 'Manage Subscription' : 'Upgrade to Pro'}
                    </Button>
                    <Button url="/app/additional" variant="tertiary" fullWidth>
                      App Settings
                    </Button>
                  </BlockStack>
                </BlockStack>
              </Card>

              {/* App Info */}
              <Card>
                <BlockStack gap="400">
                  <Text variant="headingMd" as="h2">Campaign Pilot</Text>
                  <BlockStack gap="200">
                    <Text variant="bodyMd">
                      Boost your sales with intelligent tier discounts that automatically apply based on cart quantities.
                    </Text>
                    <Divider />
                    <BlockStack gap="200">
                      <InlineStack align="space-between">
                        <Text variant="bodySm" tone="subdued">Version</Text>
                        <Text variant="bodySm">2.0.0</Text>
                      </InlineStack>
                      <InlineStack align="space-between">
                        <Text variant="bodySm" tone="subdued">Framework</Text>
                        <Text variant="bodySm">Remix</Text>
                      </InlineStack>
                      <InlineStack align="space-between">
                        <Text variant="bodySm" tone="subdued">Database</Text>
                        <Text variant="bodySm">Prisma</Text>
                      </InlineStack>
                    </BlockStack>
                  </BlockStack>
                </BlockStack>
              </Card>

              {/* Features */}
              <Card>
                <BlockStack gap="400">
                  <Text variant="headingMd" as="h2">Features</Text>
                  <BlockStack gap="200">
                    <InlineStack gap="200" blockAlign="center">
                      <div style={{
                        width: '8px',
                        height: '8px',
                        borderRadius: '50%',
                        backgroundColor: '#00A651'
                      }} />
                      <Text variant="bodyMd">Automatic tier discounts</Text>
                    </InlineStack>
                    <InlineStack gap="200" blockAlign="center">
                      <div style={{
                        width: '8px',
                        height: '8px',
                        borderRadius: '50%',
                        backgroundColor: '#00A651'
                      }} />
                      <Text variant="bodyMd">Quantity-based pricing</Text>
                    </InlineStack>
                    <InlineStack gap="200" blockAlign="center">
                      <div style={{
                        width: '8px',
                        height: '8px',
                        borderRadius: '50%',
                        backgroundColor: '#00A651'
                      }} />
                      <Text variant="bodyMd">Customer targeting</Text>
                    </InlineStack>
                    <InlineStack gap="200" blockAlign="center">
                      <div style={{
                        width: '8px',
                        height: '8px',
                        borderRadius: '50%',
                        backgroundColor: isPro ? '#00A651' : '#C9CCCF'
                      }} />
                      <Text variant="bodyMd" tone={isPro ? undefined : "subdued"}>
                        Advanced analytics {!isPro && "(Pro)"}
                      </Text>
                    </InlineStack>
                    <InlineStack gap="200" blockAlign="center">
                      <div style={{
                        width: '8px',
                        height: '8px',
                        borderRadius: '50%',
                        backgroundColor: isPro ? '#00A651' : '#C9CCCF'
                      }} />
                      <Text variant="bodyMd" tone={isPro ? undefined : "subdued"}>
                        Unlimited discounts {!isPro && "(Pro)"}
                      </Text>
                    </InlineStack>
                  </BlockStack>
                </BlockStack>
              </Card>
            </BlockStack>
          </Layout.Section>
        </Layout>
      </BlockStack>
    </Page>
  );
}
