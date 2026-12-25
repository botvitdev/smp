const CarryOnDataManager = Java.loadClass("tschipp.carryon.common.carry.CarryOnDataManager");
const StaminaAPI = Java.loadClass("com.evandev.modest_meals.api.StaminaApi");
const StaminaHelper = Java.loadClass("com.evandev.modest_meals.stamina.StaminaHelper");
const HashMap = Java.loadClass("java.util.HashMap"); // JS's Map doesn't work for some reasons

const DRAIN_PER_TICK = 1;
const JUMP_DRAIN_LEVELS = 10;
const NORMAL_WALK_SPEED = 0.1;

NativeEvents.onEvent(
    "net.neoforged.neoforge.event.entity.living.LivingEvent$LivingJumpEvent",
    (event) => {
        const player = event.getEntity();
        if (!player.isPlayer()) return;
        if (player.isCreative() || player.isSpectator()) return;
        if (!StaminaAPI.isEnabled()) return;
        if (!CarryOnDataManager.getCarryData(player).isCarrying()) return;

        const stamina = StaminaHelper.get(player);
        const data = stamina.getData();

        if (data.isExhausted() || data.getStamina() <= 0) {
            player.setMotionY(0);
            return;
        }

        stamina.spend(JUMP_DRAIN_LEVELS);
        stamina.syncNow();
    },
);

const State = {
    Carrying: 0,
    Locked: 1,
};

const players = new HashMap();

PlayerEvents.tick((event) => {
    const { player } = event;

    if (player.isClientPlayer() || player.isSpectator() || player.isCreative())
        return;
    if (!StaminaAPI.isEnabled()) return;

    const uuid = player.getUuid().toString();
    const stamina = StaminaHelper.get(player);
    const data = stamina.getData();

    const setSpeed = (speed) => player.setDefaultMovementSpeed(speed);

    // Only count down, don't regen
    const pinCooldown = () => {
        const cooldown = Math.max(
            stamina.getCooldownInTicks(),
            stamina.getExhaustionCooldownInTicks(),
        );

        if (cooldown > 0) data.setCooldown(cooldown);
    };

    // Forces the idle branch, preventing the 0-1 flicker caused by the recharge branch
    const freezeAtZero = () => {
        data.setExhausted(false);
        data.setRemaining(0);
        data.setStaminaUsingTicks(
            stamina.getDurationInTicks(),
            stamina.getMaxLevel(),
        );
        stamina.syncNow();
    };

    const state = players.containsKey(uuid) ? Number(players.get(uuid)) : null;

    if (!CarryOnDataManager.getCarryData(player).isCarrying()) {
        if (state !== null) {
            players.remove(uuid);
            data.setCooldown(0);

            if (state === State.Locked) {
                data.setExhausted(true);
                stamina.syncNow();
            }
        }

        setSpeed(NORMAL_WALK_SPEED);
        return;
    }

    pinCooldown(); // Re-pinning every tick so it never reaches 0

    // Can't move when exhausted while carrying
    if (state === State.Locked || data.isExhausted()) {
        if (state !== State.Locked) players.put(uuid, State.Locked);
        if (data.isExhausted() || data.getRemaining() !== 0) freezeAtZero();

        player.setSprinting(false);
        setSpeed(0);
        return;
    }

    if (state === null) {
        players.put(uuid, State.Carrying);
        stamina.syncNow();
    }

    // Drain stamina while moving and carrying
    if (stamina.isMoving() && !stamina.isExerting()) {
        stamina.spendTicks(DRAIN_PER_TICK);
    }

    setSpeed(data.isExhausted() ? 0 : NORMAL_WALK_SPEED);
});
