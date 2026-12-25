const CarryOnDataManager = Java.loadClass("tschipp.carryon.common.carry.CarryOnDataManager");
const StaminaAPI = Java.loadClass("com.evandev.modest_meals.api.StaminaApi");
const StaminaHelper = Java.loadClass("com.evandev.modest_meals.stamina.StaminaHelper");

NativeEvents.onEvent(
    "net.neoforged.neoforge.event.entity.living.LivingEvent$LivingJumpEvent",
    (event) => {
        const player = event.getEntity();

        if (!player.isPlayer()) return;
        if (player.isCreative() || player.isSpectator()) return;
        if (!StaminaAPI.isEnabled()) return;
        if (!CarryOnDataManager.getCarryData(player).isCarrying()) return;
        if (StaminaHelper.get(player).getData().getStamina() > 0) return;

        player.setMotionY(0);
    },
);
