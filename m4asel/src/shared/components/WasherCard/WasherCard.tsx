import { useQueryClient } from '@tanstack/react-query';
import { router } from 'expo-router';
import { useState } from 'react';
import { StyleProp, Text, TouchableOpacity, View, ViewStyle } from "react-native";
import { Icon } from 'react-native-elements';
import { bookmarksService } from '@/src/services/bookmarks.service';
import BookmarkIcon from '@/src/shared/components/BookmarkIcon';
import { colors } from '@/src/theme';
import { formatTime } from '@/src/utils/helpers';
import type { Washer } from '@/types/api';
import { styles } from "./WasherCard.styles";

interface WasherCardProps {
    item: Washer;
    /** Whether this washer is already bookmarked (map: false, bookmarks list: true). */
    initialSaved?: boolean;
    /** Per-screen container overrides (width/margins). */
    style?: StyleProp<ViewStyle>;
}

// Static placeholders until the API returns these fields.
const RATING = 3;
const MAX_STARS = 5;

export default function WasherCard({ item, initialSaved = item.bookmarked ?? false, style }: WasherCardProps) {
    const queryClient = useQueryClient();
    const [saved, setSaved] = useState(initialSaved);
    const [saving, setSaving] = useState(false);

    // The ranking endpoint now reports real travel time instead of a km estimate.
    const travel = item.travel_min != null
        ? `نحو ${Math.max(1, Math.round(item.travel_min))} دقيقة`
        : "وقت الوصول غير متاح";
    const arrival = formatTime(item.arrival_time);
    const prices = [...new Set([item.min_price, item.max_price])]
        .filter((price): price is number => price != null)
        .map(price => `₪ ${price}`).join(" – ");

    const toggleSave = async () => {
        if (saving) return;
        setSaving(true);
        const next = !saved;
        setSaved(next); // optimistic
        try {
            if (next) await bookmarksService.add(item.id);
            else await bookmarksService.remove(item.id);
            // Keep the Bookmarks page (GET /bookmarks) in sync with this change.
            queryClient.invalidateQueries({ queryKey: ["bookmarks"] });
        } catch {
            setSaved(!next); // revert on failure
        } finally {
            setSaving(false);
        }
    };

    return (
        <View style={[styles.card, style]}>
            {/* ── Top: bookmark toggle (left) + name & subtitle (right) ── */}
            <View style={styles.topRow}>
                <TouchableOpacity
                    style={styles.bookmarkBtn}
                    onPress={toggleSave}
                    hitSlop={8}
                    activeOpacity={0.7}
                >
                    <BookmarkIcon size={18} active={saved} />
                </TouchableOpacity>
                <View style={styles.titleCol}>
                    <Text style={styles.cardTitle} numberOfLines={1}>{item.display_name}</Text>
                    {!!item.address && <Text style={styles.subtitle} numberOfLines={1}>{item.address}</Text>}
                </View>
            </View>

            {/* ── Rating (static placeholder) ── */}
            <View style={styles.starsRow}>
                {Array.from({ length: MAX_STARS }).map((_, i) => (
                    <Icon
                        key={i}
                        name="star"
                        type="material"
                        size={19}
                        color={i < RATING ? colors.warning : colors.borderStrong}
                    />
                ))}
            </View>

            {/* Service prices and arrival details */}
            <View style={styles.infoRow}>
                <View style={styles.priceBlock}>
                    <Text style={styles.priceLabel}>الخدمات</Text>
                    <Text style={styles.priceValue}>{prices || "السعر غير متاح"}</Text>
                </View>
                <View style={styles.metaCol}>
                    <View style={styles.metaItem}>
                        <Text style={styles.metaText}>{travel}</Text>
                        <Icon name="place" type="material" size={15} color={colors.primary} />
                    </View>
                    <View style={styles.metaItem}>
                        <Text style={styles.metaText}>يصل {arrival}</Text>
                        <Icon name="schedule" type="material" size={14} color={colors.primary} />
                    </View>
                </View>
            </View>

            {/* ── Book button ── */}
            <TouchableOpacity
                style={styles.bookBtn}
                onPress={() => router.push(`/(main)/BookingServicePage?washerId=${item.id}`)}
                activeOpacity={0.85}
            >
                <Text style={styles.bookBtnText}>احجز الآن!</Text>
            </TouchableOpacity>
        </View>
    );
}
