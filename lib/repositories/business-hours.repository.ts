import { eq } from "drizzle-orm";
import { db } from "../db";
import { businessHours } from "../db/schema";

export async function getBusinessHoursRepo(business_id: number) {
    return await db
        .select()
        .from(businessHours)
        .where(eq(businessHours.business_id, business_id));
}