import { json } from "@remix-run/node";
import { useActionData, useLoaderData, useSubmit, useNavigation } from "@remix-run/react";
import {
    Page,
    Layout,
    Card,
    Button,
    BlockStack,
    InlineStack,
    Text,
    Modal,
    Badge,
    Loading,
    Frame,
    Divider,
    EmptyState,
} from "@shopify/polaris";
import { useState, useEffect } from "react";
import { authenticate } from "../shopify.server";
import { useAppBridge } from "@shopify/app-bridge-react";
import db from "./../db.server";
import { ComprehensiveDiscountForm } from "../components/discounts/ComprehensiveDiscountForm";

export const loader = async ({ request }) => {
    const { session } = await authenticate.admin(request);
    console.log(session.shop);
    await db.$connect();
    console.log("✅ Database connection successful!");
    const discounts = await db.tierDiscount.findMany({
        where: { shop: session.shop },
        orderBy: { createdAt: 'desc' },
        include: {
            customerSegments: true,
            discountUsages: true,
        },
    });
    return json({ discounts });
};

export const action = async ({ request }) => {
    const { admin, session } = await authenticate.admin(request);
    const formData = await request.formData();
    const intent = formData.get("intent");

    // Handle delete intent
    if (intent === "delete") {
        const discountId = formData.get("discountId");
        const tierDiscount = await db.tierDiscount.findUnique({ 
            where: { id: discountId },
            include: { customerSegments: true, discountUsages: true }
        });

        if (tierDiscount.gid) {
            await admin.graphql(
                `#graphql
                mutation discountAutomaticDelete($id: ID!) {
                    discountAutomaticDelete(id: $id) {
                        deletedAutomaticDiscountId
                        userErrors {
                            field
                            message
                        }
                    }
                }`,
                { variables: { id: tierDiscount.gid } }
            );
        }

        await db.tierDiscount.delete({ where: { id: discountId } });
        return json({ success: true, message: "Discount deleted successfully." });
    }

    // Handle create/update intent
    const discountData = JSON.parse(formData.get("discountData"));
    
    // Prepare the base input object for the Shopify discount mutation
    const discountInput = {
        title: discountData.title,
        discountClasses: ["PRODUCT"],
        functionId: "32eefc57-5381-49cf-a09b-291dff267273", // Replace with your Shopify Function ID
        startsAt: discountData.startsAt || new Date().toISOString(),
        endsAt: discountData.endsAt || undefined,
        combinesWith: {
            orderDiscounts: discountData.combinesWithOrder,
            productDiscounts: discountData.combinesWithProduct,
            shippingDiscounts: discountData.combinesWithShipping,
        },
        metafields: [],
    };

    // Store discount configuration in metafields
    const discountConfig = {
        discountType: discountData.discountType,
        discountSubType: discountData.discountSubType,
        tiers: discountData.tiers,
        additionalConfig: discountData.additionalConfig,
        usageLimit: discountData.usageLimit,
        appliesOncePerCustomer: discountData.appliesOncePerCustomer,
        customerTags: discountData.customerTags,
        customerSelection: discountData.customerSelection,
    };

    discountInput.metafields.push({
        key: "config",
        namespace: "$app:tier-discount",
        type: "json",
        value: JSON.stringify(discountConfig),
    });

    let response;
    if (discountData.id) {
        // Update existing discount
        const tierDiscount = await db.tierDiscount.findUnique({ where: { id: discountData.id } });

        const metafieldResponse = await admin.graphql(
            `#graphql
            query getDiscount($id: ID!) {
                discountNode(id: $id) {
                    configMetafield: metafield(namespace: "$app:tier-discount", key: "config") {
                        id
                    }
                }
            }`,
            { variables: { id: tierDiscount.gid } }
        );
        const metafieldResponseJson = await metafieldResponse.json();
        const configMetafieldId = metafieldResponseJson.data.discountNode.configMetafield?.id;

        if (configMetafieldId) {
            discountInput.metafields.push({
                id: configMetafieldId,
                value: JSON.stringify(discountConfig),
            });
        }

        const mutation = `
            mutation discountAutomaticAppUpdate($automaticAppDiscount: DiscountAutomaticAppInput!, $id: ID!) {
                discountAutomaticAppUpdate(automaticAppDiscount: $automaticAppDiscount, id: $id) {
                    automaticAppDiscount {
                        discountId
                    }
                    userErrors {
                        field
                        message
                    }
                }
            }`;
        
        response = await admin.graphql(mutation, {
            variables: {
                automaticAppDiscount: discountInput,
                id: tierDiscount.gid,
            },
        });
    } else {
        // Create new discount
        const mutation = `
            mutation discountAutomaticAppCreate($automaticAppDiscount: DiscountAutomaticAppInput!) {
                discountAutomaticAppCreate(automaticAppDiscount: $automaticAppDiscount) {
                    automaticAppDiscount {
                        discountId
                    }
                    userErrors {
                        field
                        message
                    }
                }
            }`;
        
        response = await admin.graphql(mutation, {
            variables: {
                automaticAppDiscount: discountInput,
            },
        });
    }

    const responseJson = await response.json();
    const createData = responseJson.data?.discountAutomaticAppCreate;
    const updateData = responseJson.data?.discountAutomaticAppUpdate;
    
    if (createData?.userErrors?.length > 0) {
        console.error('Create discount errors:', createData.userErrors);
        return json({ 
            success: false, 
            message: createData.userErrors[0].message || "Failed to create discount" 
        });
    }
    
    if (updateData?.userErrors?.length > 0) {
        console.error('Update discount errors:', updateData.userErrors);
        return json({ 
            success: false, 
            message: updateData.userErrors[0].message || "Failed to update discount" 
        });
    }

    if (createData?.automaticAppDiscount?.discountId) {
        const gid = createData.automaticAppDiscount.discountId;
        await db.tierDiscount.create({
            data: {
                shop: session.shop,
                title: discountData.title,
                code: discountData.code || "",
                discountType: discountData.discountType,
                discountSubType: discountData.discountSubType,
                tiers: discountData.tiers,
                additionalConfig: discountData.additionalConfig,
                gid: gid,
                startsAt: discountData.startsAt ? new Date(discountData.startsAt) : new Date(),
                endsAt: discountData.endsAt ? new Date(discountData.endsAt) : null,
                combinesWithOrder: discountData.combinesWithOrder,
                combinesWithProduct: discountData.combinesWithProduct,
                combinesWithShipping: discountData.combinesWithShipping,
                usageLimit: discountData.usageLimit,
                appliesOncePerCustomer: discountData.appliesOncePerCustomer,
                customerTags: discountData.customerTags,
                customerSelection: discountData.customerSelection,
            },
        });
        return json({ success: true, message: "Discount created successfully." });
    } else if (updateData?.automaticAppDiscount?.discountId) {
        await db.tierDiscount.update({
            where: { id: discountData.id },
            data: {
                title: discountData.title,
                code: discountData.code || "",
                discountType: discountData.discountType,
                discountSubType: discountData.discountSubType,
                tiers: discountData.tiers,
                additionalConfig: discountData.additionalConfig,
                startsAt: discountData.startsAt ? new Date(discountData.startsAt) : new Date(),
                endsAt: discountData.endsAt ? new Date(discountData.endsAt) : null,
                combinesWithOrder: discountData.combinesWithOrder,
                combinesWithProduct: discountData.combinesWithProduct,
                combinesWithShipping: discountData.combinesWithShipping,
                usageLimit: discountData.usageLimit,
                appliesOncePerCustomer: discountData.appliesOncePerCustomer,
                customerTags: discountData.customerTags,
                customerSelection: discountData.customerSelection,
            },
        });
        return json({ success: true, message: "Discount updated successfully." });
    } else {
        console.error('Unexpected response:', responseJson);
        return json({ 
            success: false, 
            message: "Unexpected response from Shopify API" 
        });
    }
};

export default function TierDiscountPage() {
    const navigation = useNavigation();
    const isSubmitting = navigation.state === 'submitting';

    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingDiscount, setEditingDiscount] = useState(null);
    const [discountToDelete, setDiscountToDelete] = useState(null);
    const { discounts } = useLoaderData();
    const submit = useSubmit();
    const actionData = useActionData();
    const shopify = useAppBridge();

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

    const getDiscountTypeDisplay = (discount) => {
        const typeMap = {
            quantity: '📦 Quantity',
            spend: '💰 Spend',
            customer_segment: '👥 Customer',
            time_based: '⏰ Time',
            subscription: '🔄 Subscription'
        };
        return typeMap[discount.discountType] || '📦 Quantity';
    };

    useEffect(() => {
        if (actionData) {
            if (actionData.success) {
                shopify.toast.show(actionData.message, { isError: false });
            } else {
                shopify.toast.show(actionData.message, { isError: true });
            }
        }
    }, [actionData, shopify]);

    const handleModalClose = () => {
        setIsModalOpen(false);
        setEditingDiscount(null);
    };

    const handleModalOpen = () => setIsModalOpen(true);

    const handleEditClick = (discount) => {
        setEditingDiscount(discount);
        setIsModalOpen(true);
    };

    const handleSaveDiscount = (discountData) => {
        const formData = new FormData();
        formData.append("discountData", JSON.stringify(discountData));
        submit(formData, { method: "post" });
        handleModalClose();
    };

    const handleDeleteClick = (discountId) => {
        const discount = discounts.find(d => d.id === discountId);
        setDiscountToDelete(discount);
    };

    const handleConfirmDelete = () => {
        if (!discountToDelete) return;
        
        const formData = new FormData();
        formData.append("intent", "delete");
        formData.append("discountId", discountToDelete.id);
        submit(formData, { method: "post" });
        setDiscountToDelete(null);
    };

    const handleCancelDelete = () => {
        setDiscountToDelete(null);
    };

    return (
        <Frame>
            <Page
                title="Tier Discounts"
                subtitle="Create and manage comprehensive tier discounts"
                primaryAction={
                    <Button variant="primary" onClick={handleModalOpen}>
                        Create Discount
                    </Button>
                }
            >
                {isSubmitting ? <Loading /> : null}
                
                <Layout>
                    <Layout.Section>
                        <Card>
                            <BlockStack gap="300">
                                {discounts.length === 0 ? (
                                    <EmptyState
                                        heading="No discounts created yet"
                                        action={{
                                            content: 'Create your first discount',
                                            onAction: handleModalOpen,
                                        }}
                                        image="https://cdn.shopify.com/s/files/1/0583/6465/7734/files/empty-discount.png?v=1705280535"
                                    >
                                        <p>Create tier discounts to boost sales with intelligent pricing strategies.</p>
                                    </EmptyState>
                                ) : (
                                    <ul style={{ padding: 0, margin: 0 }}>
                                        {discounts.map((discount) => (
                                            <li key={discount.id} style={{ 
                                                display: 'flex', 
                                                justifyContent: 'space-between', 
                                                alignItems: 'center', 
                                                listStyle: 'none', 
                                                padding: '16px 0', 
                                                borderBottom: '1px solid #E1E3E5' 
                                            }}>
                                                <div style={{ flex: 1 }}>
                                                    <InlineStack gap="200" blockAlign="center">
                                                        <Text as="h3" variant="headingMd">{discount.title}</Text>
                                                        <Badge tone={getDiscountStatus(discount).tone}>
                                                            {getDiscountStatus(discount).text}
                                                        </Badge>
                                                        <Badge tone="info">
                                                            {getDiscountTypeDisplay(discount)}
                                                        </Badge>
                                                    </InlineStack>
                                                    
                                                    <Text variant="bodySm" tone="subdued">
                                                        {discount.code && `Code: ${discount.code} • `}
                                                        {discount.tiers?.length || 0} tier{(discount.tiers?.length || 0) !== 1 ? 's' : ''} • 
                                                        Created {new Date(discount.createdAt).toLocaleDateString()}
                                                    </Text>
                                                    
                                                    <InlineStack gap="400" wrap={false}>
                                                        {discount.usageLimit && (
                                                            <Text variant="bodySm" tone="subdued">
                                                                Usage limit: {discount.usageLimit}
                                                            </Text>
                                                        )}
                                                        {discount.appliesOncePerCustomer && (
                                                            <Text variant="bodySm" tone="subdued">
                                                                Once per customer
                                                            </Text>
                                                        )}
                                                        {discount.customerSelection === "specific" && discount.customerTags && (
                                                            <Text variant="bodySm" tone="subdued">
                                                                Tags: {discount.customerTags}
                                                            </Text>
                                                        )}
                                                        {discount.totalUsage > 0 && (
                                                            <Text variant="bodySm" tone="subdued">
                                                                Used {discount.totalUsage} times
                                                            </Text>
                                                        )}
                                                    </InlineStack>
                                                </div>
                                                
                                                <InlineStack gap="200">
                                                    <Button onClick={() => handleEditClick(discount)} disabled={isSubmitting}>
                                                        Edit
                                                    </Button>
                                                    <Button
                                                        onClick={() => handleDeleteClick(discount.id)}
                                                        destructive
                                                        loading={isSubmitting}
                                                    >
                                                        Delete
                                                    </Button>
                                                </InlineStack>
                                            </li>
                                        ))}
                                    </ul>
                                )}
                            </BlockStack>
                        </Card>
                    </Layout.Section>
                </Layout>

                {/* Create/Edit Modal */}
                <Modal
                    open={isModalOpen}
                    onClose={handleModalClose}
                    title={editingDiscount ? "Edit Tier Discount" : "Create Tier Discount"}
                    size="large"
                    primaryAction={{
                        content: "Save",
                        onAction: () => {
                            // The form handles submission internally
                        },
                        loading: isSubmitting,
                    }}
                    secondaryActions={[
                        {
                            content: "Cancel",
                            onAction: handleModalClose,
                        },
                    ]}
                >
                    <Modal.Section>
                        <ComprehensiveDiscountForm
                            discount={editingDiscount}
                            onSubmit={handleSaveDiscount}
                            onCancel={handleModalClose}
                            isLoading={isSubmitting}
                        />
                    </Modal.Section>
                </Modal>

                {/* Delete Confirmation Modal */}
                <Modal
                    size="large"
                    open={!!discountToDelete}
                    onClose={handleCancelDelete}
                    title="Delete Discount"
                    primaryAction={{
                        content: 'Delete',
                        onAction: handleConfirmDelete,
                        destructive: true,
                    }}
                    secondaryActions={[
                        {
                            content: 'Cancel',
                            onAction: handleCancelDelete,
                        },
                    ]}
                >
                    <Modal.Section>
                        <Text variant="bodyMd">
                            Are you sure you want to delete the discount "{discountToDelete?.title}"? This action cannot be undone.
                        </Text>
                    </Modal.Section>
                </Modal>
            </Page>
        </Frame>
    );
}
