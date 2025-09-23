// React import removed - not needed in modern React
import {
  Card,
  BlockStack,
  Text,
  TextField,
  Checkbox,
  Select,
  ChoiceList,
  Divider,
} from '@shopify/polaris';

export function AdvancedConfiguration({
  discountType,
  discountSubType,
  config,
  onConfigChange
}) {
  const updateConfig = (field, value) => {
    onConfigChange({
      ...config,
      [field]: value
    });
  };

  const renderCustomerSegmentConfig = () => {
    if (discountType !== 'customer_segment') return null;

    return (
      <Card>
        <BlockStack gap="400">
          <Text variant="headingMd">Customer Segment Configuration</Text>
          
          {discountSubType === 'membership_levels' && (
            <BlockStack gap="300">
              <Text variant="bodyMd" fontWeight="medium">Membership Levels</Text>
              <TextField
                label="Customer Tags (comma-separated)"
                value={config.customerTags || ''}
                onChange={(value) => updateConfig('customerTags', value)}
                helpText="e.g., vip, premium, member"
              />
              <TextField
                label="Order Count Threshold"
                value={config.orderCountThreshold || ''}
                onChange={(value) => updateConfig('orderCountThreshold', value)}
                type="number"
                helpText="Minimum number of orders for membership"
              />
            </BlockStack>
          )}

          {discountSubType === 'first_time_vs_returning' && (
            <BlockStack gap="300">
              <Text variant="bodyMd" fontWeight="medium">Customer Type Configuration</Text>
              <TextField
                label="First-Time Customer Discount %"
                value={config.firstTimeDiscount || ''}
                onChange={(value) => updateConfig('firstTimeDiscount', value)}
                type="number"
              />
              <TextField
                label="Returning Customer Discount %"
                value={config.returningDiscount || ''}
                onChange={(value) => updateConfig('returningDiscount', value)}
                type="number"
              />
            </BlockStack>
          )}
        </BlockStack>
      </Card>
    );
  };

  const renderTimeBasedConfig = () => {
    if (discountType !== 'time_based') return null;

    return (
      <Card>
        <BlockStack gap="400">
          <Text variant="headingMd">Time-Based Configuration</Text>
          
          {discountSubType === 'early_bird' && (
            <BlockStack gap="300">
              <Text variant="bodyMd" fontWeight="medium">Early Bird Settings</Text>
              <TextField
                label="Total Customer Limit"
                value={config.totalLimit || ''}
                onChange={(value) => updateConfig('totalLimit', value)}
                type="number"
                helpText="Maximum number of customers who can use this discount"
              />
              <TextField
                label="Time Window (hours)"
                value={config.timeWindow || ''}
                onChange={(value) => updateConfig('timeWindow', value)}
                type="number"
                helpText="How long the early bird discount is available"
              />
            </BlockStack>
          )}

          {discountSubType === 'seasonal' && (
            <BlockStack gap="300">
              <Text variant="bodyMd" fontWeight="medium">Seasonal Settings</Text>
              <TextField
                label="Start Date"
                value={config.startDate || ''}
                onChange={(value) => updateConfig('startDate', value)}
                type="date"
              />
              <TextField
                label="End Date"
                value={config.endDate || ''}
                onChange={(value) => updateConfig('endDate', value)}
                type="date"
              />
              <TextField
                label="Time Intervals (days)"
                value={config.timeIntervals || ''}
                onChange={(value) => updateConfig('timeIntervals', value)}
                type="number"
                helpText="How often the discount changes (in days)"
              />
            </BlockStack>
          )}
        </BlockStack>
      </Card>
    );
  };

  const renderSubscriptionConfig = () => {
    if (discountType !== 'subscription') return null;

    return (
      <Card>
        <BlockStack gap="400">
          <Text variant="headingMd">Subscription Configuration</Text>
          
          {discountSubType === 'longer_commitment' && (
            <BlockStack gap="300">
              <Text variant="bodyMd" fontWeight="medium">Commitment Settings</Text>
              <TextField
                label="Base Price ($)"
                value={config.basePrice || ''}
                onChange={(value) => updateConfig('basePrice', value)}
                type="number"
                helpText="Original monthly price"
              />
              <Select
                label="Billing Cycle"
                options={[
                  { label: 'Monthly', value: 'monthly' },
                  { label: 'Quarterly', value: 'quarterly' },
                  { label: 'Yearly', value: 'yearly' }
                ]}
                value={config.billingCycle || 'monthly'}
                onChange={(value) => updateConfig('billingCycle', value)}
              />
            </BlockStack>
          )}

          {discountSubType === 'subscription_quantity' && (
            <BlockStack gap="300">
              <Text variant="bodyMd" fontWeight="medium">Subscription Quantity Settings</Text>
              <TextField
                label="Base Unit Price ($)"
                value={config.baseUnitPrice || ''}
                onChange={(value) => updateConfig('baseUnitPrice', value)}
                type="number"
                helpText="Original price per unit"
              />
              <Select
                label="Subscription Type"
                options={[
                  { label: 'Box Subscription', value: 'box' },
                  { label: 'Product Subscription', value: 'product' },
                  { label: 'Service Subscription', value: 'service' }
                ]}
                value={config.subscriptionType || 'box'}
                onChange={(value) => updateConfig('subscriptionType', value)}
              />
            </BlockStack>
          )}
        </BlockStack>
      </Card>
    );
  };

  const renderProductTargeting = () => {
    return (
      <Card>
        <BlockStack gap="400">
          <Text variant="headingMd">Product Targeting</Text>
          
          <TextField
            label="Product IDs (comma-separated)"
            value={config.productIds || ''}
            onChange={(value) => updateConfig('productIds', value)}
            helpText="Leave empty to apply to all products"
          />
          
          <TextField
            label="Collection IDs (comma-separated)"
            value={config.collectionIds || ''}
            onChange={(value) => updateConfig('collectionIds', value)}
            helpText="Apply discount to specific collections"
          />
          
          <TextField
            label="Variant IDs (comma-separated)"
            value={config.variantIds || ''}
            onChange={(value) => updateConfig('variantIds', value)}
            helpText="Apply discount to specific variants"
          />
        </BlockStack>
      </Card>
    );
  };

  const renderOrderValueLimits = () => {
    return (
      <Card>
        <BlockStack gap="400">
          <Text variant="headingMd">Order Value Limits</Text>
          
          <TextField
            label="Minimum Order Value ($)"
            value={config.minimumOrderValue || ''}
            onChange={(value) => updateConfig('minimumOrderValue', value)}
            type="number"
            helpText="Minimum cart value required for discount"
          />
          
          <TextField
            label="Maximum Order Value ($)"
            value={config.maximumOrderValue || ''}
            onChange={(value) => updateConfig('maximumOrderValue', value)}
            type="number"
            helpText="Maximum cart value for discount (optional)"
          />
        </BlockStack>
      </Card>
    );
  };

  return (
    <BlockStack gap="500">
      {renderCustomerSegmentConfig()}
      {renderTimeBasedConfig()}
      {renderSubscriptionConfig()}
      {renderProductTargeting()}
      {renderOrderValueLimits()}
    </BlockStack>
  );
}
