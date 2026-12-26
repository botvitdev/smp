const CarryOnDataManager = Java.loadClass("tschipp.carryon.common.carry.CarryOnDataManager");
const StaminaAPI = Java.loadClass("com.evandev.modest_meals.api.StaminaApi");
const StaminaHelper = Java.loadClass("com.evandev.modest_meals.stamina.StaminaHelper");

const JUMP_DRAIN_LEVELS = 10;

function isPlayerCarrying(entity) {
	return (
		entity.isPlayer() &&
		!entity.isCreative() &&
		!entity.isSpectator() &&
		CarryOnDataManager.getCarryData(entity).isCarrying()
	);
}

// No sprinting while carrying
NativeEvents.onEvent("net.neoforged.neoforge.event.tick.PlayerTickEvent$Post", (event) => {
	const player = event.getEntity();
	if (!player.isClientPlayer() || !isPlayerCarrying(player)) return;
	if (player.isSprinting()) player.setSprinting(false);
});

// Jumping costs stamina, and is blocked without any
NativeEvents.onEvent("net.neoforged.neoforge.event.entity.living.LivingEvent$LivingJumpEvent", (event) => {
	const player = event.getEntity();
	if (!StaminaAPI.isEnabled() || !isPlayerCarrying(player)) return;

	const stamina = StaminaHelper.get(player);
	const data = stamina.getData();

	if (data.isExhausted() || data.getStamina() <= 0) {
		player.setMotionY(0);
	} else if (!player.isClientPlayer()) {
		stamina.spend(JUMP_DRAIN_LEVELS);
		stamina.syncNow();
	}
});
