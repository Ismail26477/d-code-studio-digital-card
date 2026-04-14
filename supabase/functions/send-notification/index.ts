import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  try {
    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const supabase = createClient(supabaseUrl, serviceRoleKey);

    const { card_id, type, visitor_name } = await req.json();

    if (!card_id || !type) {
      return new Response(JSON.stringify({ error: "card_id and type required" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Look up card owner
    const { data: card, error: cardError } = await supabase
      .from("cards")
      .select("owner_user_id, name")
      .eq("id", card_id)
      .single();

    if (cardError || !card?.owner_user_id) {
      return new Response(JSON.stringify({ error: "Card or owner not found" }), {
        status: 404,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const name = visitor_name || "Someone";
    let title: string;
    let message: string;

    if (type === "lead") {
      title = "New Lead Received";
      message = `${name} shared their contact details via your card "${card.name}"`;
    } else if (type === "meeting") {
      title = "New Meeting Booked";
      message = `${name} booked a meeting via your card "${card.name}"`;
    } else if (type === "view") {
      title = "Card Viewed";
      message = `Someone viewed your card "${card.name}"`;
    } else if (type === "click") {
      title = "Link Clicked";
      message = `Someone clicked a link on your card "${card.name}"`;
    } else {
      title = "New Notification";
      message = `Activity on your card "${card.name}"`;
    }

    const { error: insertError } = await supabase.from("notifications").insert({
      user_id: card.owner_user_id,
      type,
      title,
      message,
      card_id,
    });

    if (insertError) {
      return new Response(JSON.stringify({ error: insertError.message }), {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    return new Response(JSON.stringify({ success: true }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (err) {
    return new Response(JSON.stringify({ error: err.message }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
