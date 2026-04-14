import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { MongoClient, ObjectId } from "npm:mongodb@6.3.0";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

let cachedClient: MongoClient | null = null;

async function getDb() {
  const uri = Deno.env.get("MONGODB_URI");
  if (!uri) throw new Error("MONGODB_URI not configured");

  if (!cachedClient) {
    cachedClient = new MongoClient(uri);
    await cachedClient.connect();
  }
  return cachedClient.db("veda-ai-card");
}

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { action, collection, data, filter, update, sort, limit } = await req.json();
    const db = await getDb();
    const col = db.collection(collection);

    let result: any;

    switch (action) {
      case "find": {
        let cursor = col.find(filter || {});
        if (sort) cursor = cursor.sort(sort);
        if (limit) cursor = cursor.limit(limit);
        result = await cursor.toArray();
        // Convert _id to string id for frontend compatibility
        result = result.map((doc: any) => ({ ...doc, id: doc._id.toString(), _id: undefined }));
        break;
      }
      case "findOne": {
        let query = filter || {};
        // Support finding by string id
        if (query._id && typeof query._id === "string") {
          try {
            query._id = new ObjectId(query._id);
          } catch {
            // If not valid ObjectId, try as string
          }
        }
        const doc = await col.findOne(query);
        if (doc) {
          result = { ...doc, id: doc._id.toString(), _id: undefined };
        } else {
          result = null;
        }
        break;
      }
      case "insertOne": {
        const insertData = { ...data, created_at: new Date().toISOString(), updated_at: new Date().toISOString() };
        const insertResult = await col.insertOne(insertData);
        result = { id: insertResult.insertedId.toString(), ...insertData };
        break;
      }
      case "updateOne": {
        let query = filter || {};
        if (query._id && typeof query._id === "string") {
          try {
            query._id = new ObjectId(query._id);
          } catch {}
        }
        const updateData = { ...update, updated_at: new Date().toISOString() };
        await col.updateOne(query, { $set: updateData });
        result = { success: true };
        break;
      }
      case "deleteOne": {
        let query = filter || {};
        if (query._id && typeof query._id === "string") {
          try {
            query._id = new ObjectId(query._id);
          } catch {}
        }
        await col.deleteOne(query);
        result = { success: true };
        break;
      }
      case "count": {
        result = { count: await col.countDocuments(filter || {}) };
        break;
      }
      default:
        return new Response(JSON.stringify({ error: `Unknown action: ${action}` }), {
          status: 400,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
    }

    return new Response(JSON.stringify({ data: result }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (error: any) {
    console.error("MongoDB proxy error:", error);
    return new Response(JSON.stringify({ error: error.message }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
