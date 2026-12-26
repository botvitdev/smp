const CarryOnDataManager = Java.loadClass("tschipp.carryon.common.carry.CarryOnDataManager");
const StaminaAPI = Java.loadClass("com.evandev.modest_meals.api.StaminaApi");
const StaminaHelper = Java.loadClass("com.evandev.modest_meals.stamina.StaminaHelper");
const Operation = Java.loadClass("net.minecraft.world.entity.ai.attributes.AttributeModifier$Operation");
const HashMap = Java.loadClass("java.util.HashMap"); // JS's Map doesn't work for some reasons

const DRAIN_PER_TICK = 1;
const ATTR_MOVEMENT_SPEED = "minecraft:generic.movement_speed";
const MOD_CARRY_MOVEMENT_LOCK = "kubejs:carry_movement_lock";

const STATE_CARRYING = 0;
const STATE_LOCKED = 1;

const players = new HashMap();

PlayerEvents.tick((event) => {
	const { player } = event;
	if (player.isClientPlayer()) return;
	if (!StaminaAPI.isEnabled()) return;

	const uuid = player.getUuid().toString();
	const state = players.containsKey(uuid) ? Number(players.get(uuid)) : null;
	const stamina = StaminaHelper.get(player);
	const data = stamina.getData();

	/**
	 * Release player movement.
	 * Should be safe to call for syncing even when the player is not blocked.
	 */
	const releaseMovement = () => {
		player.removeAttribute(ATTR_MOVEMENT_SPEED, MOD_CARRY_MOVEMENT_LOCK);
		players.remove(uuid);
	};

	/**
	 * Prevent player from moving using attribute modifier.
	 */
	const lockMovement = () => {
		players.put(uuid, STATE_LOCKED);
		player.setSprinting(false);
		player.modifyAttribute(ATTR_MOVEMENT_SPEED, MOD_CARRY_MOVEMENT_LOCK, -1, Operation.ADD_MULTIPLIED_TOTAL);
	};

	if (player.isSpectator() || player.isCreative() || !StaminaAPI.isEnabled()) {
		releaseMovement();
		return;
	}

	if (!CarryOnDataManager.getCarryData(player).isCarrying()) {
		if (state !== null) data.setCooldown(0); // clear the custom delay so regen can start again

		// Put them back into exhausted state since
		// the stamina freezing trick skipped this mechanic entirely
		if (state === STATE_LOCKED) {
			data.setExhausted(true);
			stamina.syncNow();
		}

		releaseMovement();
		return;
	}

	data.setCooldown(69); // Prevent stamina regen with a fixed cooldown

	if (state === STATE_LOCKED || data.isExhausted()) {
		// As soon as the player becomes exhausted, clear the flag and hold
		// stamina at 0. This stops the mod's exhaustion regen from fighting
		// the script, which makes the bar flicker between 0 and 1
		if (data.isExhausted() || data.getRemaining() !== 0) {
			data.setExhausted(false);
			data.setRemaining(0);
			data.setStaminaUsingTicks(stamina.getDurationInTicks(), stamina.getMaxLevel());
			stamina.syncNow();
		}

		if (state !== STATE_LOCKED || player.age % 20 === 0) {
			player.setStatusMessage(Text.red("You're exhausted! Put it down to recover."));
		}

		lockMovement();
		return;
	}

	if (state === null) {
		players.put(uuid, STATE_CARRYING);
		stamina.syncNow();
	}

	if (stamina.isMoving() && !stamina.isExerting()) {
		stamina.spendTicks(DRAIN_PER_TICK);
	}
});
