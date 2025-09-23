# Comprehensive Tier Discount Types Guide

This guide covers all the discount types implemented in Campaign Pilot, with examples and best practices for each.

## Table of Contents

1. [Quantity-Based Discounts](#1-quantity-based-discounts)
2. [Spend-Based Discounts](#2-spend-based-discounts)
3. [Customer Segment-Based Tiers](#3-customer-segment-based-tiers)
4. [Time-Based Tier Discounts](#4-time-based-tier-discounts)
5. [Subscription/Recurring Order Tiers](#5-subscriptionrecurring-order-tiers)
6. [Best Practices](#best-practices)
7. [Implementation Examples](#implementation-examples)

## 1. Quantity-Based Discounts

Encourage customers to buy more units with quantity-based pricing strategies.

### 1.1 Buy More, Pay Less per Unit

**Use Case**: Electronics, books, clothing
**Goal**: Increase average order quantity

```javascript
{
  discountType: "quantity",
  discountSubType: "buy_more_pay_less",
  tiers: [
    { quantity: 1, discountPercentage: 0 },
    { quantity: 3, discountPercentage: 10 },
    { quantity: 5, discountPercentage: 15 },
    { quantity: 10, discountPercentage: 20 }
  ]
}
```

**Example**: 1 item = $10, 3 items = $8 each, 5 items = $7 each

### 1.2 Bundle Pricing

**Use Case**: Beauty products, supplements, small items
**Goal**: Clear inventory with fixed bundle pricing

```javascript
{
  discountType: "quantity",
  discountSubType: "bundle_pricing",
  tiers: [
    { quantity: 3, bundlePrice: 25, originalPrice: 30 },
    { quantity: 5, bundlePrice: 40, originalPrice: 50 },
    { quantity: 10, bundlePrice: 75, originalPrice: 100 }
  ]
}
```

**Example**: 3 for $20 (instead of $10 each)

### 1.3 Buy X, Get Y at Discount

**Use Case**: Clothing, accessories, seasonal items
**Goal**: Increase cart size with promotional offers

```javascript
{
  discountType: "quantity",
  discountSubType: "buy_x_get_y",
  tiers: [
    { buyQuantity: 2, getQuantity: 1, discountPercentage: 50 },
    { buyQuantity: 4, getQuantity: 2, discountPercentage: 50 },
    { buyQuantity: 6, getQuantity: 3, discountPercentage: 50 }
  ]
}
```

**Example**: Buy 2, get the 3rd at 50% off

## 2. Spend-Based Discounts

Encourage customers to increase cart value with spend-based incentives.

### 2.1 Cart Value Thresholds

**Use Case**: General merchandise, home goods
**Goal**: Boost average order value (AOV)

```javascript
{
  discountType: "spend",
  discountSubType: "cart_thresholds",
  tiers: [
    { spendAmount: 50, discountPercentage: 5 },
    { spendAmount: 100, discountPercentage: 10 },
    { spendAmount: 200, discountPercentage: 15 },
    { spendAmount: 500, discountPercentage: 20 }
  ]
}
```

**Example**: Spend $50 → 10% off, Spend $100 → 20% off

### 2.2 Fixed Dollar Discounts

**Use Case**: High-value items, furniture, electronics
**Goal**: Encourage larger purchases with fixed savings

```javascript
{
  discountType: "spend",
  discountSubType: "fixed_dollar",
  tiers: [
    { spendAmount: 200, discountAmount: 20 },
    { spendAmount: 500, discountAmount: 50 },
    { spendAmount: 1000, discountAmount: 150 },
    { spendAmount: 2000, discountAmount: 400 }
  ]
}
```

**Example**: Spend $75 → Get $10 off, Spend $150 → Get $30 off

## 3. Customer Segment-Based Tiers

Different discounts based on customer type and behavior.

### 3.1 Membership Levels

**Use Case**: Loyalty programs, VIP customers
**Goal**: Reward customer loyalty and encourage higher tiers

```javascript
{
  discountType: "customer_segment",
  discountSubType: "membership_levels",
  customerSegmentConfig: {
    segments: [
      { name: "silver", discountPercentage: 5, criteria: { orderCount: 5 } },
      { name: "gold", discountPercentage: 10, criteria: { orderCount: 15 } },
      { name: "platinum", discountPercentage: 15, criteria: { orderCount: 30 } }
    ]
  },
  customerTags: "member"
}
```

**Example**: Silver = 5% off, Gold = 10% off, Platinum = 15% off

### 3.2 First-Time vs Returning Customers

**Use Case**: Customer acquisition and retention
**Goal**: Attract new customers while rewarding returning ones

```javascript
{
  discountType: "customer_segment",
  discountSubType: "first_time_vs_returning",
  customerSegmentConfig: {
    customerTypes: {
      first_time: { discountPercentage: 20 },
      returning: { discountPercentage: 10 }
    }
  }
}
```

**Example**: First order 20% off, Returning customers get tiered loyalty pricing

## 4. Time-Based Tier Discounts

Discounts that change over time to create urgency and drive sales.

### 4.1 Early Bird Tiers

**Use Case**: Product launches, flash sales, limited releases
**Goal**: Create urgency and reward early adopters

```javascript
{
  discountType: "time_based",
  discountSubType: "early_bird",
  timeBasedConfig: {
    endTime: "2024-12-31T23:59:59Z",
    totalLimit: 1000,
    currentUsage: 0,
    tiers: [
      { customerLimit: 100, discountPercentage: 30 },
      { customerLimit: 300, discountPercentage: 20 },
      { customerLimit: 1000, discountPercentage: 10 }
    ]
  }
}
```

**Example**: First 100 customers get 30% off, next 200 get 20% off

### 4.2 Seasonal/Limited Tiers

**Use Case**: Holiday sales, seasonal promotions, clearance events
**Goal**: Drive sales during specific time periods

```javascript
{
  discountType: "time_based",
  discountSubType: "seasonal",
  timeBasedConfig: {
    tiers: [
      { 
        timePeriod: "Black Friday", 
        discountPercentage: 25,
        startTime: "2024-11-29T00:00:00Z",
        endTime: "2024-11-29T23:59:59Z"
      },
      { 
        timePeriod: "Cyber Monday", 
        discountPercentage: 20,
        startTime: "2024-12-02T00:00:00Z",
        endTime: "2024-12-02T23:59:59Z"
      },
      { 
        timePeriod: "Holiday Week", 
        discountPercentage: 15,
        startTime: "2024-12-23T00:00:00Z",
        endTime: "2024-12-30T23:59:59Z"
      }
    ]
  }
}
```

**Example**: Week 1 = 25% off, Week 2 = 15% off, Week 3 = 10% off

## 5. Subscription/Recurring Order Tiers

Used in SaaS or subscription eCommerce for recurring revenue optimization.

### 5.1 Longer Commitment = Bigger Discount

**Use Case**: SaaS subscriptions, annual memberships
**Goal**: Increase customer lifetime value and reduce churn

```javascript
{
  discountType: "subscription",
  discountSubType: "longer_commitment",
  subscriptionConfig: {
    basePrice: 29.99,
    billingCycle: "monthly",
    tiers: [
      { commitmentPeriod: "monthly", discountPercentage: 0 },
      { commitmentPeriod: "quarterly", discountPercentage: 10 },
      { commitmentPeriod: "yearly", discountPercentage: 20 }
    ]
  }
}
```

**Example**: Monthly = $10, Quarterly = $9/month, Yearly = $8/month

### 5.2 Quantity in Subscription

**Use Case**: Subscription boxes, recurring product orders
**Goal**: Increase subscription value with quantity incentives

```javascript
{
  discountType: "subscription",
  discountSubType: "subscription_quantity",
  subscriptionConfig: {
    baseUnitPrice: 25,
    subscriptionType: "box",
    tiers: [
      { subscriptionQuantity: 1, unitPrice: 25 },
      { subscriptionQuantity: 2, unitPrice: 22 },
      { subscriptionQuantity: 3, unitPrice: 20 },
      { subscriptionQuantity: 5, unitPrice: 18 }
    ]
  }
}
```

**Example**: Subscribe to 1 box = $20, 2 boxes = $18 each, 3+ boxes = $15 each

## Best Practices

### 1. Tier Structure
- **Start with small incentives**: Don't give away too much margin
- **Create meaningful gaps**: Each tier should offer noticeably better value
- **Limit tiers**: 3-5 tiers work best; more can confuse customers
- **Test and optimize**: Monitor performance and adjust tiers based on data

### 2. Pricing Psychology
- **Anchor high**: Show original prices to emphasize savings
- **Use odd numbers**: $19.99 feels better than $20.00
- **Create urgency**: Limited-time offers drive immediate action
- **Social proof**: Show how many customers benefit from each tier

### 3. Customer Experience
- **Clear messaging**: Explain the discount clearly and prominently
- **Progress indicators**: Show customers how close they are to the next tier
- **Mobile optimization**: Ensure discounts work well on mobile devices
- **Easy checkout**: Don't let discount complexity slow down purchases

### 4. Analytics and Testing
- **Track performance**: Monitor conversion rates, AOV, and profit margins
- **A/B test tiers**: Test different tier structures and pricing
- **Customer feedback**: Listen to customer preferences and pain points
- **Seasonal adjustments**: Adapt discounts based on seasonal trends

## Implementation Examples

### E-commerce Store Example
```javascript
// Boost AOV with spend-based discounts
const aovDiscount = {
  title: "Spend More, Save More",
  discountType: "spend",
  discountSubType: "cart_thresholds",
  tiers: [
    { spendAmount: 75, discountPercentage: 10 },
    { spendAmount: 150, discountPercentage: 15 },
    { spendAmount: 300, discountPercentage: 20 }
  ],
  startsAt: new Date().toISOString(),
  combinesWithProduct: true,
  customerSelection: "all"
};
```

### SaaS Company Example
```javascript
// Encourage annual subscriptions
const annualDiscount = {
  title: "Annual Subscription Savings",
  discountType: "subscription",
  discountSubType: "longer_commitment",
  subscriptionConfig: {
    basePrice: 99,
    tiers: [
      { commitmentPeriod: "monthly", discountPercentage: 0 },
      { commitmentPeriod: "yearly", discountPercentage: 20 }
    ]
  },
  customerSelection: "all"
};
```

### Fashion Retailer Example
```javascript
// Clear seasonal inventory
const seasonalDiscount = {
  title: "End of Season Sale",
  discountType: "quantity",
  discountSubType: "buy_x_get_y",
  tiers: [
    { buyQuantity: 2, getQuantity: 1, discountPercentage: 50 },
    { buyQuantity: 4, getQuantity: 2, discountPercentage: 50 }
  ],
  endsAt: "2024-03-31T23:59:59Z",
  customerSelection: "all"
};
```

## Conclusion

The comprehensive tier discount system in Campaign Pilot provides powerful tools to boost sales, increase customer loyalty, and optimize revenue. By understanding each discount type and implementing them strategically, you can create compelling offers that drive business growth while maintaining healthy profit margins.

Remember to:
- Start with your business goals
- Choose the right discount type for your use case
- Test and optimize based on performance data
- Keep the customer experience simple and clear
- Monitor profit margins to ensure sustainability

For more detailed implementation guidance, refer to the component documentation and example configurations in the codebase.
