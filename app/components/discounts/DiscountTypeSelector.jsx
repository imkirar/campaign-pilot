// React import removed - not needed in modern React
import {
  Card,
  BlockStack,
  Text,
  Select,
  InlineStack,
  Badge,
  Divider,
  List,
} from '@shopify/polaris';

const DISCOUNT_TYPES = {
  quantity: {
    name: 'Quantity-Based Discounts',
    description: 'Encourage customers to buy more units',
    examples: [
      'Buy More, Pay Less per Unit',
      'Bundle Pricing (3 for $20)',
      'Buy X, Get Y at Discount'
    ],
    icon: '📦'
  },
  spend: {
    name: 'Spend-Based Discounts',
    description: 'Encourage customers to increase cart value',
    examples: [
      'Cart Value Thresholds',
      'Fixed Dollar Discounts'
    ],
    icon: '💰'
  },
  customer_segment: {
    name: 'Customer Segment-Based Tiers',
    description: 'Different discounts based on customer type',
    examples: [
      'Membership Levels (Silver, Gold, Platinum)',
      'First-Time vs Returning Customers'
    ],
    icon: '👥'
  },
  time_based: {
    name: 'Time-Based Tier Discounts',
    description: 'Discounts that change over time',
    examples: [
      'Early Bird Tiers',
      'Seasonal/Limited Tiers'
    ],
    icon: '⏰'
  },
  subscription: {
    name: 'Subscription/Recurring Order Tiers',
    description: 'Used in SaaS or subscription eCommerce',
    examples: [
      'Longer Commitment = Bigger Discount',
      'Quantity in Subscription'
    ],
    icon: '🔄'
  }
};

const DISCOUNT_SUBTYPES = {
  quantity: {
    buy_more_pay_less: 'Buy More, Pay Less per Unit',
    bundle_pricing: 'Bundle Pricing',
    buy_x_get_y: 'Buy X, Get Y at Discount'
  },
  spend: {
    cart_thresholds: 'Cart Value Thresholds',
    fixed_dollar: 'Fixed Dollar Discounts'
  },
  customer_segment: {
    membership_levels: 'Membership Levels',
    first_time_vs_returning: 'First-Time vs Returning Customers'
  },
  time_based: {
    early_bird: 'Early Bird Tiers',
    seasonal: 'Seasonal/Limited Tiers'
  },
  subscription: {
    longer_commitment: 'Longer Commitment = Bigger Discount',
    subscription_quantity: 'Quantity in Subscription'
  }
};

export function DiscountTypeSelector({ 
  discountType, 
  discountSubType, 
  onTypeChange, 
  onSubTypeChange 
}) {
  const typeOptions = Object.entries(DISCOUNT_TYPES).map(([value, config]) => ({
    label: `${config.icon} ${config.name}`,
    value
  }));

  const subTypeOptions = discountType && DISCOUNT_SUBTYPES[discountType] 
    ? Object.entries(DISCOUNT_SUBTYPES[discountType]).map(([value, label]) => ({
        label,
        value
      }))
    : [];

  const selectedType = DISCOUNT_TYPES[discountType];
  const selectedSubType = discountType && DISCOUNT_SUBTYPES[discountType]?.[discountSubType];

  return (
    <Card>
      <BlockStack gap="400">
        <Text variant="headingMd">Discount Type</Text>
        
        <Select
          label="Choose discount type"
          options={typeOptions}
          value={discountType}
          onChange={onTypeChange}
        />

        {discountType && (
          <>
            <Select
              label="Choose discount subtype"
              options={subTypeOptions}
              value={discountSubType}
              onChange={onSubTypeChange}
            />

            {selectedType && (
              <Card background="bg-surface-secondary">
                <BlockStack gap="300">
                  <InlineStack gap="200" blockAlign="center">
                    <Text variant="headingSm">{selectedType.icon} {selectedType.name}</Text>
                    {selectedSubType && (
                      <Badge tone="info">{selectedSubType}</Badge>
                    )}
                  </InlineStack>
                  
                  <Text variant="bodyMd" tone="subdued">
                    {selectedType.description}
                  </Text>

                  <Divider />

                  <BlockStack gap="200">
                    <Text variant="bodySm" fontWeight="medium">Examples:</Text>
                    <List type="bullet">
                      {selectedType.examples.map((example, index) => (
                        <List.Item key={index}>
                          <Text variant="bodySm">{example}</Text>
                        </List.Item>
                      ))}
                    </List>
                  </BlockStack>
                </BlockStack>
              </Card>
            )}
          </>
        )}
      </BlockStack>
    </Card>
  );
}
