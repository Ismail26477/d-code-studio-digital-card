import { supabase } from "@/integrations/supabase/client";

interface MongoRequest {
  action: "find" | "findOne" | "insertOne" | "updateOne" | "deleteOne" | "count";
  collection: string;
  data?: Record<string, any>;
  filter?: Record<string, any>;
  update?: Record<string, any>;
  sort?: Record<string, number>;
  limit?: number;
}

async function mongoProxy<T = any>(request: MongoRequest): Promise<{ data: T | null; error: string | null }> {
  try {
    const { data, error } = await supabase.functions.invoke("mongodb-proxy", {
      body: request,
    });

    if (error) {
      console.error("MongoDB proxy error:", error);
      return { data: null, error: error.message || "Unknown error" };
    }

    if (data?.error) {
      return { data: null, error: data.error };
    }

    return { data: data?.data ?? null, error: null };
  } catch (err: any) {
    console.error("MongoDB call failed:", err);
    return { data: null, error: err.message };
  }
}

// Convenience wrappers matching common patterns
export const mongodb = {
  find: <T = any>(collection: string, filter?: Record<string, any>, sort?: Record<string, number>, limit?: number) =>
    mongoProxy<T[]>({ action: "find", collection, filter, sort, limit }),

  findOne: <T = any>(collection: string, filter: Record<string, any>) =>
    mongoProxy<T>({ action: "findOne", collection, filter }),

  insertOne: <T = any>(collection: string, data: Record<string, any>) =>
    mongoProxy<T>({ action: "insertOne", collection, data }),

  updateOne: (collection: string, filter: Record<string, any>, update: Record<string, any>) =>
    mongoProxy({ action: "updateOne", collection, filter, update }),

  deleteOne: (collection: string, filter: Record<string, any>) =>
    mongoProxy({ action: "deleteOne", collection, filter }),

  count: (collection: string, filter?: Record<string, any>) =>
    mongoProxy<{ count: number }>({ action: "count", collection, filter }),
};
