import React, { useState } from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  TextInput,
  KeyboardAvoidingView,
  Platform,
  Alert,
} from "react-native";
import Animated, { FadeInDown, SlideInUp } from "react-native-reanimated";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { useNavigation, useRoute } from "@react-navigation/native";
import { format } from "date-fns";
import { useTheme } from "../../theme";
import { useAuthStore } from "../../store/authStore";
import { useExpenseStore } from "../../store/expenseStore";
import { ALL_CATEGORIES, CATEGORY_CONFIG } from "../../utils/categories";
import { parseAmountInput, formatINR } from "../../utils/currency";
import { PAYMENT_METHODS, QUICK_AMOUNTS } from "../../utils/constants";
import { CategoryIcon } from "../../components/expense/ExpenseCard";
import { Button } from "../../components/common/Button";
import { AddExpenseRouteProp } from "../../navigation/types";
import { ExpenseCategory, PaymentMethod } from "../../types/expense";

export const AddExpenseScreen: React.FC = () => {
  const navigation = useNavigation<any>();
  const route = useRoute<AddExpenseRouteProp>();
  const { colors, borderRadius } = useTheme();
  const { user } = useAuthStore();
  const { addExpense, isLoading } = useExpenseStore();

  const [amount, setAmount] = useState(
    route.params?.prefillAmount
      ? (route.params.prefillAmount / 100).toString()
      : ""
  );
  const [category, setCategory] = useState<ExpenseCategory>(
    route.params?.category || "food_dining"
  );
  const [description, setDescription] = useState("");
  const [date, setDate] = useState(new Date());
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("upi");
  const [upiRef, setUpiRef] = useState("");
  const [notes, setNotes] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});

  const validate = () => {
    const errs: Record<string, string> = {};
    if (!amount || parseAmountInput(amount) === 0)
      errs.amount = "Enter a valid amount";
    if (!description.trim()) errs.description = "Description is required";
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSave = async () => {
    if (!validate() || !user) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    console.log({
      userId: user.uid,
      // familyId: user.familyId,
      amount: parseAmountInput(amount),
      category,
      description: description.trim(),
      date,
      paymentMethod,
      // upiRef: upiRef.trim() || undefined,
      // notes: notes.trim() || undefined,
      isAutoImported: false,
    });
    try {
      await addExpense({
        userId: user.uid,
        // familyId: user.familyId,
        amount: parseAmountInput(amount),
        category,
        description: description.trim(),
        date,
        paymentMethod,
        // upiRef: upiRef.trim() || undefined,
        // notes: notes.trim() || undefined,
        isAutoImported: false,
      });

      navigation.goBack();
    } catch (err) {
      Alert.alert("Error", "Failed to save expense. Please try again.");
      console.log("errr", err);
    }
  };

  const handleQuickAmount = (val: number) => {
    setAmount(val.toString());
    setErrors((e) => ({ ...e, amount: "" }));
    Haptics.selectionAsync();
  };

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      {/* Header */}
      <View
        style={[
          styles.header,
          { backgroundColor: colors.surface, borderBottomColor: colors.border },
        ]}
      >
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <MaterialCommunityIcons
            name="close"
            size={24}
            color={colors.textSecondary}
          />
        </TouchableOpacity>
        <Text style={[styles.headerTitle, { color: colors.textPrimary }]}>
          Add Expense
        </Text>
        <TouchableOpacity onPress={handleSave} disabled={isLoading}>
          <Text
            style={{ color: colors.primary, fontSize: 16, fontWeight: "700" }}
          >
            {isLoading ? "..." : "Save"}
          </Text>
        </TouchableOpacity>
      </View>

      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <ScrollView
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          {/* Amount Input */}
          <Animated.View
            entering={FadeInDown.delay(100).springify()}
            style={[styles.amountSection, { backgroundColor: colors.primary }]}
          >
            <Text style={styles.amountLabel}>Amount (₹)</Text>
            <View style={styles.amountRow}>
              <Text style={styles.rupeeSign}>₹</Text>
              <TextInput
                value={amount}
                onChangeText={(t) => {
                  setAmount(t);
                  setErrors((e) => ({ ...e, amount: "" }));
                }}
                keyboardType="decimal-pad"
                style={styles.amountInput}
                placeholder="0"
                placeholderTextColor="rgba(255,255,255,0.5)"
                autoFocus
              />
            </View>
            {errors.amount && (
              <Text style={styles.amountError}>{errors.amount}</Text>
            )}

            {/* Quick Amounts */}
            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              <View style={{ flexDirection: "row", gap: 8, marginTop: 12 }}>
                {QUICK_AMOUNTS.map((v) => (
                  <TouchableOpacity
                    key={v}
                    onPress={() => handleQuickAmount(v)}
                    style={[
                      styles.quickAmountChip,
                      amount === v.toString() && styles.quickAmountActive,
                    ]}
                  >
                    <Text
                      style={[
                        styles.quickAmountText,
                        amount === v.toString() && styles.quickAmountActiveText,
                      ]}
                    >
                      ₹{v}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </ScrollView>
          </Animated.View>

          <View style={{ padding: 16, gap: 20 }}>
            {/* Category */}
            <Animated.View entering={FadeInDown.delay(150).springify()}>
              <Text
                style={[styles.sectionLabel, { color: colors.textSecondary }]}
              >
                Category
              </Text>
              <View style={styles.categoryGrid}>
                {ALL_CATEGORIES.map((cat) => {
                  const cfg = CATEGORY_CONFIG[cat];
                  const isSelected = category === cat;
                  return (
                    <TouchableOpacity
                      key={cat}
                      onPress={() => {
                        setCategory(cat);
                        Haptics.selectionAsync();
                      }}
                      style={[
                        styles.categoryItem,
                        {
                          borderColor: isSelected ? cfg.color : colors.border,
                          backgroundColor: isSelected
                            ? cfg.lightBg
                            : colors.surface,
                        },
                      ]}
                    >
                      <CategoryIcon category={cat} size={32} showBg={false} />
                      <Text
                        style={[
                          styles.categoryLabel,
                          { color: isSelected ? cfg.color : colors.textMuted },
                        ]}
                        numberOfLines={1}
                      >
                        {cfg.label.split(" ")[0]}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
            </Animated.View>

            {/* Description */}
            <Animated.View entering={FadeInDown.delay(200).springify()}>
              <Text
                style={[styles.sectionLabel, { color: colors.textSecondary }]}
              >
                Description *
              </Text>
              <TextInput
                value={description}
                onChangeText={(t) => {
                  setDescription(t);
                  setErrors((e) => ({ ...e, description: "" }));
                }}
                placeholder="What was this for?"
                placeholderTextColor={colors.textMuted}
                style={[
                  styles.textField,
                  {
                    backgroundColor: colors.surface,
                    borderColor: errors.description
                      ? colors.danger
                      : colors.border,
                    color: colors.textPrimary,
                  },
                ]}
              />
              {errors.description && (
                <Text
                  style={{ color: colors.danger, fontSize: 12, marginTop: 4 }}
                >
                  {errors.description}
                </Text>
              )}
            </Animated.View>

            {/* Date */}
            <Animated.View entering={FadeInDown.delay(220).springify()}>
              <Text
                style={[styles.sectionLabel, { color: colors.textSecondary }]}
              >
                Date
              </Text>
              <TouchableOpacity
                style={[
                  styles.textField,
                  {
                    backgroundColor: colors.surface,
                    borderColor: colors.border,
                    flexDirection: "row",
                    alignItems: "center",
                    gap: 10,
                  },
                ]}
              >
                <MaterialCommunityIcons
                  name="calendar"
                  size={20}
                  color={colors.textMuted}
                />
                <Text style={{ color: colors.textPrimary, fontSize: 15 }}>
                  {format(date, "dd MMMM yyyy")}
                </Text>
              </TouchableOpacity>
            </Animated.View>

            {/* Payment Method */}
            <Animated.View entering={FadeInDown.delay(240).springify()}>
              <Text
                style={[styles.sectionLabel, { color: colors.textSecondary }]}
              >
                Payment Method
              </Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                <View style={{ flexDirection: "row", gap: 10 }}>
                  {PAYMENT_METHODS.map((method) => {
                    const isSelected = paymentMethod === method.id;
                    return (
                      <TouchableOpacity
                        key={method.id}
                        onPress={() => {
                          setPaymentMethod(method.id as PaymentMethod);
                          Haptics.selectionAsync();
                        }}
                        style={[
                          styles.methodChip,
                          {
                            backgroundColor: isSelected
                              ? colors.primaryLight
                              : colors.surface,
                            borderColor: isSelected
                              ? colors.primary
                              : colors.border,
                          },
                        ]}
                      >
                        <MaterialCommunityIcons
                          name={method.icon as any}
                          size={18}
                          color={isSelected ? colors.primary : colors.textMuted}
                        />
                        <Text
                          style={[
                            styles.methodLabel,
                            {
                              color: isSelected
                                ? colors.primary
                                : colors.textSecondary,
                            },
                          ]}
                        >
                          {method.label}
                        </Text>
                      </TouchableOpacity>
                    );
                  })}
                </View>
              </ScrollView>
            </Animated.View>

            {/* UPI Ref (conditional) */}
            {paymentMethod === "upi" && (
              <Animated.View entering={FadeInDown.springify()}>
                <Text
                  style={[styles.sectionLabel, { color: colors.textSecondary }]}
                >
                  UPI Reference (optional)
                </Text>
                <TextInput
                  value={upiRef}
                  onChangeText={setUpiRef}
                  placeholder="e.g. 123456789012"
                  placeholderTextColor={colors.textMuted}
                  style={[
                    styles.textField,
                    {
                      backgroundColor: colors.surface,
                      borderColor: colors.border,
                      color: colors.textPrimary,
                    },
                  ]}
                  keyboardType="numeric"
                />
              </Animated.View>
            )}

            {/* Notes */}
            <Animated.View entering={FadeInDown.delay(260).springify()}>
              <Text
                style={[styles.sectionLabel, { color: colors.textSecondary }]}
              >
                Notes (optional)
              </Text>
              <TextInput
                value={notes}
                onChangeText={setNotes}
                placeholder="Add a note..."
                placeholderTextColor={colors.textMuted}
                style={[
                  styles.textField,
                  {
                    backgroundColor: colors.surface,
                    borderColor: colors.border,
                    color: colors.textPrimary,
                    minHeight: 80,
                    textAlignVertical: "top",
                  },
                ]}
                multiline
                numberOfLines={3}
              />
            </Animated.View>

            <Button
              title="Save Expense"
              onPress={handleSave}
              isLoading={isLoading}
              fullWidth
              size="lg"
              style={{ marginBottom: 32 }}
            />
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
};

const styles = StyleSheet.create({
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingVertical: 16,
    paddingTop: 56,
    borderBottomWidth: 1,
  },
  headerTitle: { fontSize: 17, fontWeight: "700" },
  amountSection: { padding: 24, paddingTop: 32, paddingBottom: 28 },
  amountLabel: {
    fontSize: 13,
    color: "rgba(255,255,255,0.7)",
    marginBottom: 8,
  },
  amountRow: { flexDirection: "row", alignItems: "center" },
  rupeeSign: { fontSize: 36, color: "#fff", fontWeight: "700", marginRight: 4 },
  amountInput: {
    fontSize: 52,
    fontWeight: "800",
    color: "#fff",
    flex: 1,
    padding: 0,
  },
  amountError: { color: "rgba(255,200,200,1)", fontSize: 12, marginTop: 4 },
  quickAmountChip: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 20,
    backgroundColor: "rgba(255,255,255,0.15)",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.3)",
  },
  quickAmountActive: { backgroundColor: "#fff" },
  quickAmountText: {
    fontSize: 13,
    fontWeight: "600",
    color: "rgba(255,255,255,0.9)",
  },
  quickAmountActiveText: { color: "#6C63FF" },
  sectionLabel: {
    fontSize: 13,
    fontWeight: "600",
    marginBottom: 10,
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  categoryGrid: { flexDirection: "row", flexWrap: "wrap", gap: 10 },
  categoryItem: {
    width: "18%",
    aspectRatio: 0.9,
    borderRadius: 12,
    borderWidth: 1.5,
    alignItems: "center",
    justifyContent: "center",
    gap: 4,
  },
  categoryLabel: { fontSize: 9, fontWeight: "600", textAlign: "center" },
  textField: {
    borderRadius: 12,
    borderWidth: 1.5,
    paddingHorizontal: 14,
    paddingVertical: 13,
    fontSize: 15,
  },
  methodChip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 7,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 10,
    borderWidth: 1.5,
  },
  methodLabel: { fontSize: 13, fontWeight: "600" },
});
