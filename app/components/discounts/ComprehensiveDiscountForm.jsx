import { useState, useEffect } from 'react';
import {
  Card,
  BlockStack,
  Text,
  TextField,
  Button,
  Checkbox,
  ChoiceList,
  DatePicker,
  Popover,
  InlineStack,
  Divider,
  Badge,
  CalloutCard,
} from '@shopify/polaris';
import { DiscountTypeSelector } from './DiscountTypeSelector';
import { TierConfiguration } from './TierConfiguration';
import { AdvancedConfiguration } from './AdvancedConfiguration';

export function ComprehensiveDiscountForm({
  discount = null,
  onSubmit,
  onCancel,
  isLoading = false
}) {
  // Basic discount information
  const [discountTitle, setDiscountTitle] = useState(discount?.title || '');
  const [discountCode, setDiscountCode] = useState(discount?.code || '');
  
  // Discount type configuration
  const [discountType, setDiscountType] = useState(discount?.discountType || 'quantity');
  const [discountSubType, setDiscountSubType] = useState(discount?.discountSubType || 'buy_more_pay_less');
  
  // Tier configuration
  const [tiers, setTiers] = useState(discount?.tiers || [{ quantity: '', discountPercentage: '' }]);
  
  // Additional configuration
  const [additionalConfig, setAdditionalConfig] = useState(discount?.additionalConfig || {});
  
  // Enhanced discount configuration
  const [combinesWithOrder, setCombinesWithOrder] = useState(discount?.combinesWithOrder || false);
  const [combinesWithProduct, setCombinesWithProduct] = useState(discount?.combinesWithProduct !== undefined ? discount.combinesWithProduct : true);
  const [combinesWithShipping, setCombinesWithShipping] = useState(discount?.combinesWithShipping || false);
  const [usageLimit, setUsageLimit] = useState(discount?.usageLimit?.toString() || '');
  const [appliesOncePerCustomer, setAppliesOncePerCustomer] = useState(discount?.appliesOncePerCustomer || false);
  const [customerTags, setCustomerTags] = useState(discount?.customerTags || '');
  const [customerSelection, setCustomerSelection] = useState(discount?.customerSelection || 'all');
  
  // Date configuration
  const [startsAt, setStartsAt] = useState(discount?.startsAt ? new Date(discount.startsAt).toISOString().slice(0, 16) : '');
  const [endsAt, setEndsAt] = useState(discount?.endsAt ? new Date(discount.endsAt).toISOString().slice(0, 16) : '');
  
  // DatePicker state
  const [startDatePicker, setStartDatePicker] = useState({
    month: new Date().getMonth(),
    year: new Date().getFullYear(),
  });
  const [endDatePicker, setEndDatePicker] = useState({
    month: new Date().getMonth(),
    year: new Date().getFullYear(),
  });
  const [selectedStartDate, setSelectedStartDate] = useState(discount?.startsAt ? new Date(discount.startsAt) : new Date());
  const [selectedEndDate, setSelectedEndDate] = useState(discount?.endsAt ? new Date(discount.endsAt) : null);
  const [showStartDatePicker, setShowStartDatePicker] = useState(false);
  const [showEndDatePicker, setShowEndDatePicker] = useState(false);

  // Validation state
  const [errors, setErrors] = useState({});

  // Reset tiers when discount type changes
  useEffect(() => {
    if (discountType) {
      const defaultTier = getDefaultTier(discountType, discountSubType);
      setTiers([defaultTier]);
    }
  }, [discountType, discountSubType]);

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
      default:
        return { quantity: '', discountPercentage: '' };
    }
  };

  const validateForm = () => {
    const newErrors = {};

    if (!discountTitle.trim()) {
      newErrors.title = 'Discount title is required';
    }

    if (!startsAt) {
      newErrors.startsAt = 'Start date is required';
    }

    if (endsAt && new Date(endsAt) <= new Date(startsAt)) {
      newErrors.endsAt = 'End date must be after start date';
    }

    // Validate tiers
    tiers.forEach((tier, index) => {
      const tierFields = getTierFields(discountType, discountSubType);
      tierFields.forEach(field => {
        if (!tier[field.key] || tier[field.key].toString().trim() === '') {
          newErrors[`tier_${index}_${field.key}`] = `${field.label} is required`;
        }
      });
    });

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const getTierFields = (type, subType) => {
    switch (type) {
      case 'quantity':
        switch (subType) {
          case 'buy_more_pay_less':
            return [
              { key: 'quantity', label: 'Min Quantity' },
              { key: 'discountPercentage', label: 'Discount %' }
            ];
          case 'bundle_pricing':
            return [
              { key: 'quantity', label: 'Bundle Size' },
              { key: 'bundlePrice', label: 'Bundle Price' },
              { key: 'originalPrice', label: 'Original Price' }
            ];
          case 'buy_x_get_y':
            return [
              { key: 'buyQuantity', label: 'Buy Quantity' },
              { key: 'getQuantity', label: 'Get Quantity' },
              { key: 'discountPercentage', label: 'Discount %' }
            ];
          default:
            return [
              { key: 'quantity', label: 'Min Quantity' },
              { key: 'discountPercentage', label: 'Discount %' }
            ];
        }
      case 'spend':
        switch (subType) {
          case 'cart_thresholds':
            return [
              { key: 'spendAmount', label: 'Min Spend' },
              { key: 'discountPercentage', label: 'Discount %' }
            ];
          case 'fixed_dollar':
            return [
              { key: 'spendAmount', label: 'Min Spend' },
              { key: 'discountAmount', label: 'Discount Amount' }
            ];
          default:
            return [
              { key: 'spendAmount', label: 'Min Spend' },
              { key: 'discountPercentage', label: 'Discount %' }
            ];
        }
      default:
        return [
          { key: 'quantity', label: 'Min Quantity' },
          { key: 'discountPercentage', label: 'Discount %' }
        ];
    }
  };

  const handleSubmit = () => {
    if (!validateForm()) {
      return;
    }

    const discountData = {
      title: discountTitle,
      code: discountCode,
      discountType,
      discountSubType,
      tiers,
      additionalConfig,
      combinesWithOrder,
      combinesWithProduct,
      combinesWithShipping,
      usageLimit: usageLimit ? parseInt(usageLimit) : null,
      appliesOncePerCustomer,
      customerTags: customerTags || null,
      customerSelection,
      startsAt: startsAt || new Date().toISOString(),
      endsAt: endsAt || null,
      ...(discount && { id: discount.id })
    };

    onSubmit(discountData);
  };

  const getDiscountPreview = () => {
    if (!tiers.length || !discountType) return null;

    const firstTier = tiers[0];
    let preview = '';

    switch (discountType) {
      case 'quantity':
        switch (discountSubType) {
          case 'buy_more_pay_less':
            preview = `${firstTier.discountPercentage}% OFF (${firstTier.quantity}+ items)`;
            break;
          case 'bundle_pricing':
            preview = `${firstTier.quantity} for $${firstTier.bundlePrice}`;
            break;
          case 'buy_x_get_y':
            preview = `Buy ${firstTier.buyQuantity}, Get ${firstTier.getQuantity} at ${firstTier.discountPercentage}% off`;
            break;
          default:
            preview = `${firstTier.discountPercentage}% OFF (${firstTier.quantity}+ items)`;
        }
        break;
      case 'spend':
        if (firstTier.discountPercentage) {
          preview = `${firstTier.discountPercentage}% OFF orders over $${firstTier.spendAmount}`;
        } else {
          preview = `$${firstTier.discountAmount} OFF orders over $${firstTier.spendAmount}`;
        }
        break;
      default:
        preview = 'Discount preview';
    }

    return preview;
  };

  return (
    <BlockStack gap="500">
      {/* Discount Type Selection */}
      <DiscountTypeSelector
        discountType={discountType}
        discountSubType={discountSubType}
        onTypeChange={setDiscountType}
        onSubTypeChange={setDiscountSubType}
      />

      {/* Basic Information */}
      <Card>
        <BlockStack gap="400">
          <Text variant="headingMd">Basic Information</Text>
          
          <TextField
            label="Discount Title"
            value={discountTitle}
            onChange={setDiscountTitle}
            error={errors.title}
            autoComplete="off"
          />
          
          <TextField
            label="Discount Code (Optional)"
            value={discountCode}
            onChange={setDiscountCode}
            autoComplete="off"
            helpText="Leave empty for automatic discounts"
          />

          {getDiscountPreview() && (
            <CalloutCard
              title="Discount Preview"
              illustration="https://cdn.shopify.com/s/files/1/0583/6465/7734/files/discount.png?v=1705280535"
            >
              <p>{getDiscountPreview()}</p>
            </CalloutCard>
          )}
        </BlockStack>
      </Card>

      {/* Tier Configuration */}
      <TierConfiguration
        discountType={discountType}
        discountSubType={discountSubType}
        tiers={tiers}
        onTiersChange={setTiers}
      />

      {/* Advanced Configuration */}
      <AdvancedConfiguration
        discountType={discountType}
        discountSubType={discountSubType}
        config={additionalConfig}
        onConfigChange={setAdditionalConfig}
      />

      {/* Eligibility */}
      <Card>
        <BlockStack gap="400">
          <Text variant="headingMd">Eligibility</Text>
          
          <ChoiceList
            title="Customer selection"
            choices={[
              { label: 'All customers', value: 'all' },
              { label: 'Specific customer segments', value: 'specific' }
            ]}
            selected={[customerSelection]}
            onChange={([value]) => setCustomerSelection(value)}
          />
          
          {customerSelection === 'specific' && (
            <TextField
              label="Customer Tags"
              value={customerTags}
              onChange={setCustomerTags}
              autoComplete="off"
              helpText="Enter customer tags separated by commas (e.g., vip, newsletter, premium)"
            />
          )}
        </BlockStack>
      </Card>

      {/* Usage Limits */}
      <Card>
        <BlockStack gap="400">
          <Text variant="headingMd">Usage Limits</Text>
          
          <TextField
            label="Usage Limit"
            value={usageLimit}
            onChange={setUsageLimit}
            type="number"
            autoComplete="off"
            helpText="Maximum number of times this discount can be used. Leave empty for unlimited."
          />
          
          <Checkbox
            label="Limit to one use per customer"
            checked={appliesOncePerCustomer}
            onChange={setAppliesOncePerCustomer}
            helpText="When enabled, each customer can only use this discount once"
          />
        </BlockStack>
      </Card>

      {/* Combinations */}
      <Card>
        <BlockStack gap="400">
          <Text variant="headingMd">Combinations</Text>
          
          <BlockStack gap="300">
            <Checkbox
              label="Product discounts"
              checked={combinesWithProduct}
              onChange={setCombinesWithProduct}
              helpText="Allow this discount to be combined with product-level discounts"
            />
            <Checkbox
              label="Order discounts"
              checked={combinesWithOrder}
              onChange={setCombinesWithOrder}
              helpText="Allow this discount to be combined with order-level discounts"
            />
            <Checkbox
              label="Shipping discounts"
              checked={combinesWithShipping}
              onChange={setCombinesWithShipping}
              helpText="Allow this discount to be combined with shipping discounts"
            />
          </BlockStack>
        </BlockStack>
      </Card>

      {/* Active Dates */}
      <Card>
        <BlockStack gap="400">
          <Text variant="headingMd">Active Dates</Text>
          
          <TextField
            label="Start Date & Time"
            value={startsAt}
            onChange={setStartsAt}
            type="datetime-local"
            error={errors.startsAt}
            autoComplete="off"
          />
          
          <Checkbox
            label="Set end date"
            checked={!!endsAt}
            onChange={(checked) => {
              if (checked) {
                const endDate = new Date(selectedStartDate);
                endDate.setDate(endDate.getDate() + 1);
                setEndsAt(endDate.toISOString().slice(0, 16));
              } else {
                setEndsAt('');
              }
            }}
          />
          
          {endsAt && (
            <TextField
              label="End Date & Time"
              value={endsAt}
              onChange={setEndsAt}
              type="datetime-local"
              error={errors.endsAt}
              autoComplete="off"
            />
          )}
        </BlockStack>
      </Card>

      {/* Action Buttons */}
      <Card>
        <InlineStack align="end" gap="300">
          <Button onClick={onCancel} variant="tertiary">
            Cancel
          </Button>
          <Button 
            onClick={handleSubmit} 
            variant="primary"
            loading={isLoading}
          >
            {discount ? 'Update Discount' : 'Create Discount'}
          </Button>
        </InlineStack>
      </Card>
    </BlockStack>
  );
}
