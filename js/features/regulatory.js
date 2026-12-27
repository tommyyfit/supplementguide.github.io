(function () {
    const SG = window.SG = window.SG || {};

    function evaluateIngredient(input, dataset) {
        if (!input?.regulatoryKey) return { status: 'not_assessed' };
        const rules = (dataset || window.supplementRegulatoryRules)?.rules || [];
        const candidates = rules.filter(rule => rule.substanceKey === input.regulatoryKey);
        if (!candidates.length) {
            return { status: 'no_rule_found', note: 'An unmatched substance still needs legal review.' };
        }

        const rule = candidates.find(candidate =>
            candidate.plantPart === input.plantPart &&
            (candidate.standardization || null) === (input.standardization || null) &&
            candidate.amountBasis === input.amountBasis
        );
        const amount = ['number', 'string'].includes(typeof input.amount) ? Number(input.amount) : NaN;
        if (!rule || input.basis !== 'per_daily_dose' || input.unit !== rule.unit ||
            !Number.isFinite(amount) || amount <= 0 || !Number.isFinite(rule.maxAmount)) {
            return { status: 'manual_review_required' };
        }
        return {
            status: amount > rule.maxAmount ? 'over_listed_maximum' : 'within_listed_maximum',
            ruleId: rule.id,
            maximum: rule.maxAmount,
            unit: rule.unit,
            note: 'This check covers only one Czech annex limit. Safety and legal compliance require separate review.'
        };
    }

    SG.regulatory = { evaluateIngredient };
})();
