interface ExperimentWithPinnedOrder {
    pinnedOrder?: number;
}

export function orderExperiments<T extends ExperimentWithPinnedOrder>(
    experiments: readonly T[],
    random: () => number = Math.random
): T[] {
    const pinned = experiments
        .filter((experiment) => experiment.pinnedOrder !== undefined)
        .sort((a, b) => (a.pinnedOrder ?? 0) - (b.pinnedOrder ?? 0));
    const unpinned = experiments.filter((experiment) => experiment.pinnedOrder === undefined);

    for (let index = unpinned.length - 1; index > 0; index--) {
        const randomIndex = Math.floor(random() * (index + 1));
        [unpinned[index], unpinned[randomIndex]] = [unpinned[randomIndex], unpinned[index]];
    }

    return [...pinned, ...unpinned];
}
