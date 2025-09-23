// React import removed - not needed in modern React
import {
  Card,
  BlockStack,
  Text,
  TextField,
  Button,
  InlineStack,
  InlineGrid,
  FormLayout,
  Divider,
  Badge,
} from '@shopify/polaris';

export function TierConfiguration({ 
  discountType, 
  discountSubType, 
  tiers, 
  onTiersChange 
}) {
  const addTier = () => {
    const newTier = getDefaultTier(discountType, discountSubType);
    onTiersChange([...tiers, newTier]);
  };

  const removeTier = (index) => {
    if (tiers.length > 1) {
      const newTiers = tiers.filter((_, i) => i !== index);
      onTiersChange(newTiers);
    }
  };

  const updateTier = (index, field, value) => {
    const newTiers = [...tiers];
    newTiers[index][field] = value;
    onTiersChange(newTiers);
  };

  const getDefaultTier = (type, subType) => {
    switch (type) {
      case 'quantity':
        switch (subType) {
          case 'buy_more_pay_less':
            return { quantity: '', discountPercentage: '' };
          case 'bundle_pricing':
            return { quantity: '', bundlePrice: '', originalPrice: '' };
          case 'buy_x_get_y':
            return { buyQuantity: '', getQuantity: '', discountPercentage: '' };
          default:
            return { quantity: '', discountPercentage: '' };
        }
      case 'spend':
        switch (subType) {
          case 'cart_thresholds':
            return { spendAmount: '', discountPercentage: '' };
          case 'fixed_dollar':
            return { spendAmount: '', discountAmount: '' };
          default:
            return { spendAmount: '', discountPercentage: '' };
        }
      case 'customer_segment':
        return { segmentName: '', discountPercentage: '' };
      case 'time_based':
        return { timePeriod: '', discountPercentage: '' };
      case 'subscription':
        return { commitmentPeriod: '', discountPercentage: '' };
      default:
        return { quantity: '', discountPercentage: '' };
    }
  };

  const getTierFields = (type, subType) => {
    switch (type) {
      case 'quantity':
        switch (subType) {
          case 'buy_more_pay_less':
            return [
              { key: 'quantity', label: 'Min Quantity', type: 'number' },
              { key: 'discountPercentage', label: 'Discount %', type: 'number' }
            ];
          case 'bundle_pricing':
            return [
              { key: 'quantity', label: 'Bundle Size', type: 'number' },
              { key: 'bundlePrice', label: 'Bundle Price ($)', type: 'number' },
              { key: 'originalPrice', label: 'Original Price ($)', type: 'number' }
            ];
          case 'buy_x_get_y':
            return [
              { key: 'buyQuantity', label: 'Buy Quantity', type: 'number' },
              { key: 'getQuantity', label: 'Get Quantity', type: 'number' },
              { key: 'discountPercentage', label: 'Discount %', type: 'number' }
            ];
          default:
            return [
              { key: 'quantity', label: 'Min Quantity', type: 'number' },
              { key: 'discountPercentage', label: 'Discount %', type: 'number' }
            ];
        }
      case 'spend':
        switch (subType) {
          case 'cart_thresholds':
            return [
              { key: 'spendAmount', label: 'Min Spend ($)', type: 'number' },
              { key: 'discountPercentage', label: 'Discount %', type: 'number' }
            ];
          case 'fixed_dollar':
            return [
              { key: 'spendAmount', label: 'Min Spend ($)', type: 'number' },
              { key: 'discountAmount', label: 'Discount Amount ($)', type: 'number' }
            ];
          default:
            return [
              { key: 'spendAmount', label: 'Min Spend ($)', type: 'number' },
              { key: 'discountPercentage', label: 'Discount %', type: 'number' }
            ];
        }
      case 'customer_segment':
        return [
          { key: 'segmentName', label: 'Segment Name', type: 'text' },
          { key: 'discountPercentage', label: 'Discount %', type: 'number' }
        ];
      case 'time_based':
        return [
          { key: 'timePeriod', label: 'Time Period', type: 'text' },
          { key: 'discountPercentage', label: 'Discount %', type: 'number' }
        ];
      case 'subscription':
        return [
          { key: 'commitmentPeriod', label: 'Commitment Period', type: 'text' },
          { key: 'discountPercentage', label: 'Discount %', type: 'number' }
        ];
      default:
        return [
          { key: 'quantity', label: 'Min Quantity', type: 'number' },
          { key: 'discountPercentage', label: 'Discount %', type: 'number' }
        ];
    }
  };

  const tierFields = getTierFields(discountType, discountSubType);

  return (
    <Card>
      <BlockStack gap="400">
        <InlineStack align="space-between">
          <Text variant="headingMd">Tier Configuration</Text>
          <Button onClick={addTier} variant="tertiary">
            Add Tier
          </Button>
        </InlineStack>

        {tiers.map((tier, index) => (
          <Card key={index} background="bg-surface-secondary">
            <BlockStack gap="300">
              <InlineStack align="space-between" blockAlign="center">
                <Badge tone="info">Tier {index + 1}</Badge>
                {tiers.length > 1 && (
                  <Button 
                    onClick={() => removeTier(index)} 
                    variant="tertiary"
                    destructive
                  >
                    Remove
                  </Button>
                )}
              </InlineStack>

              <FormLayout>
                <InlineGrid columns={tierFields.length} gap="300">
                  {tierFields.map(field => (
                    <TextField
                      key={field.key}
                      label={field.label}
                      value={tier[field.key] || ''}
                      onChange={(value) => updateTier(index, field.key, value)}
                      type={field.type}
                      autoComplete="off"
                    />
                  ))}
                </InlineGrid>
              </FormLayout>
            </BlockStack>
          </Card>
        ))}

        {tiers.length === 0 && (
          <Card background="bg-surface-secondary">
            <BlockStack gap="300" align="center">
              <Text variant="bodyMd" tone="subdued">
                No tiers configured yet. Click "Add Tier" to get started.
              </Text>
            </BlockStack>
          </Card>
        )}
      </BlockStack>
    </Card>
  );
}
